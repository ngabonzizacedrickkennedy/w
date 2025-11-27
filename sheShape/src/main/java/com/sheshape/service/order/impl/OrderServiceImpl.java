package com.sheshape.service.order.impl;

import com.sheshape.dto.order.AddressDto;
import com.sheshape.dto.order.CheckoutRequestDto;
import com.sheshape.dto.order.OrderDto;
import com.sheshape.dto.order.PaymentDetailsDto;
import com.sheshape.dto.order.UnifiedCheckoutRequestDto;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.Product;
import com.sheshape.model.User;
import com.sheshape.model.order.Cart;
import com.sheshape.model.order.CartItem;
import com.sheshape.model.order.Order;
import com.sheshape.model.order.OrderItem;
import com.sheshape.repository.UserRepository;
import com.sheshape.repository.order.CartRepository;
import com.sheshape.repository.order.OrderRepository;
import com.sheshape.service.ProductService;
import com.sheshape.service.order.CartService;
import com.sheshape.service.order.OrderService;
import com.sheshape.service.GymProgramService;
import com.sheshape.service.NutritionPlanService;
import com.sheshape.dto.UserGymProgramDto;
import com.sheshape.dto.GymProgramDto;
import com.sheshape.dto.UserNutritionPlanDto;
import com.sheshape.dto.NutritionPlanDto;

import jakarta.mail.internet.MimeMessage;

import com.sheshape.event.OrderPlacedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.MimeMessageHelper;
import java.nio.charset.StandardCharsets;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import com.sheshape.repository.PaymentMethodRepository;
import com.sheshape.model.PaymentMethod;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CartService cartService;
    private final ProductService productService;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;
    private final ApplicationEventPublisher eventPublisher;
    private final PaymentMethodRepository paymentMethodRepository;
    private final GymProgramService gymProgramService;
    private final NutritionPlanService nutritionPlanService;

    // Use the configured Gmail address as the support email
    @Value("${spring.mail.username}")
    private String supportEmail;

    @Override
    public OrderDto checkout(Long userId, CheckoutRequestDto checkoutRequest) {
        // Validate user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // Get user's cart
        Cart cart = cartRepository.findByUserIdWithItems(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found or empty"));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot checkout with empty cart");
        }

        // Validate cart items
        if (!cartService.validateCart(userId)) {
            throw new BadRequestException("Cart contains invalid items. Please review your cart.");
        }

        // Calculate totals
        BigDecimal subtotal = calculateSubtotal(cart);
        BigDecimal shippingAmount = calculateShippingAmount(cart, checkoutRequest.getShippingAddress());
        BigDecimal taxAmount = calculateTaxAmount(subtotal);
        BigDecimal totalAmount = subtotal.add(shippingAmount).add(taxAmount);

        // Create order with generated order number
        Order order = Order.builder()
                .user(user)
                .orderNumber(generateOrderNumber())
                .status(Order.OrderStatus.PENDING)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .paymentMethod(checkoutRequest.getPaymentMethod())
                .shippingAddress(checkoutRequest.getShippingAddress().toFormattedString())
                .billingAddress(checkoutRequest.getBillingAddress() != null ?
                        checkoutRequest.getBillingAddress().toFormattedString() :
                        checkoutRequest.getShippingAddress().toFormattedString())
                .customerNotes(checkoutRequest.getCustomerNotes())
                .subtotal(subtotal)
                .taxAmount(taxAmount)
                .shippingAmount(shippingAmount)
                .totalAmount(totalAmount)
                .discountAmount(BigDecimal.ZERO)
                .estimatedDeliveryDate(calculateEstimatedDeliveryDate())
                .items(new ArrayList<>())
                .build();

        // Convert cart items to order items
        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();

            // Double-check inventory before creating order
            if (product.getInventoryCount() < cartItem.getQuantity()) {
                throw new BadRequestException("Insufficient inventory for product: " + product.getName());
            }

            // Use the existing OrderItem structure from your original code
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(cartItem.getQuantity())
                    .price(product.getPrice())
                    .discountPrice(product.getDiscountPrice())
                    .productName(product.getName())
                    .productDescription(product.getDescription())
                    .productCategory(product.getCategories().isEmpty() ?
                            null :
                            String.join(", ", product.getCategories()))
                    .productImageUrl(cartItem.getSelectedImageId() != null ? 
                        product.getImages().stream()
                            .filter(img -> img.getId().equals(cartItem.getSelectedImageId()))
                            .findFirst()
                            .map(img -> img.getImageUrl())
                            .orElse(getProductMainImageUrl(product))
                        : getProductMainImageUrl(product))
                    .build();

            order.getItems().add(orderItem);

            // Update inventory
            if (!productService.updateInventory(product.getId(), cartItem.getQuantity())) {
                throw new BadRequestException("Failed to update inventory for product: " + product.getName());
            }
        }

        // Save order
        Order savedOrder = orderRepository.save(order);

        // Process payment if payment details provided
        if (checkoutRequest.getPaymentDetails() != null) {
            boolean paymentSuccess = processPayment(savedOrder.getId(), checkoutRequest.getPaymentDetails());
            if (paymentSuccess) {
                savedOrder.setPaymentStatus(Order.PaymentStatus.PAID);
                savedOrder.setStatus(Order.OrderStatus.CONFIRMED);
                savedOrder = orderRepository.save(savedOrder);
            } else {
                savedOrder.setPaymentStatus(Order.PaymentStatus.FAILED);
                savedOrder.setStatus(Order.OrderStatus.CANCELLED);
                savedOrder = orderRepository.save(savedOrder);
                throw new BadRequestException("Payment processing failed");
            }
        }

        // Clear cart after successful order
        cartService.clearCart(userId);

        // *** NOTIFICATION EVENT: Publish event to notify admins about new order ***
        String userName = user.getProfile() != null ? 
                user.getProfile().getFirstName() + " " + user.getProfile().getLastName() :
                user.getEmail();
        
        eventPublisher.publishEvent(new OrderPlacedEvent(
                savedOrder.getId(),
                savedOrder.getOrderNumber(),
                userName,
                savedOrder.getTotalAmount()
        ));

        // Send confirmation email (async)
        try {
            sendOrderConfirmationEmail(savedOrder.getId());
        } catch (Exception e) {
            log.warn("Failed to send order confirmation email for order: {}", savedOrder.getOrderNumber(), e);
        }

        log.info("Order created successfully: {} for user: {}", savedOrder.getOrderNumber(), userId);
        return new OrderDto(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderById(Long orderId) {
        Order order = orderRepository.findByIdWithItems(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        return new OrderDto(order);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderByOrderNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with number: " + orderNumber));
        return new OrderDto(order);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderDto> getUserOrders(Long userId, Pageable pageable) {
        Page<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return orders.map(OrderDto::new);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderDto> getAllOrders(Pageable pageable) {
        Page<Order> orders = orderRepository.findAll(pageable);
        return orders.map(OrderDto::new);
    }

    @Override
    public OrderDto updateOrderStatus(Long orderId, Order.OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);
        log.info("Order status updated: {} to {}", order.getOrderNumber(), status);

        return new OrderDto(savedOrder);
    }

    @Override
    public OrderDto updatePaymentStatus(Long orderId, Order.PaymentStatus paymentStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        order.setPaymentStatus(paymentStatus);
        order.setUpdatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);
        log.info("Payment status updated for order: {} to {}", order.getOrderNumber(), paymentStatus);

        return new OrderDto(savedOrder);
    }

    @Override
    public OrderDto cancelOrder(Long orderId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (order.getStatus() == Order.OrderStatus.SHIPPED || order.getStatus() == Order.OrderStatus.DELIVERED) {
            throw new BadRequestException("Cannot cancel order that has been shipped or delivered");
        }

        order.setStatus(Order.OrderStatus.CANCELLED);
        // Store cancellation reason in customer notes since there's no separate field
        String existingNotes = order.getCustomerNotes() != null ? order.getCustomerNotes() : "";
        order.setCustomerNotes(existingNotes + "\n\nCancellation reason: " + reason);
        order.setUpdatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);
        log.info("Order cancelled: {} - Reason: {}", order.getOrderNumber(), reason);

        return new OrderDto(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderDto> getOrdersByStatus(Order.OrderStatus status, Pageable pageable) {
        Page<Order> orders = orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
        return orders.map(OrderDto::new);
    }

    @Override
    public boolean processPayment(Long orderId, PaymentDetailsDto paymentDetails) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        try {
            // Simulate payment processing
            log.info("Processing payment for order: {} Amount: {}", order.getOrderNumber(), order.getTotalAmount());

            // Mock validation
            if (order.getPaymentMethod() == Order.PaymentMethod.CREDIT_CARD ||
                    order.getPaymentMethod() == Order.PaymentMethod.DEBIT_CARD) {

                if (paymentDetails.getCardNumber() == null || paymentDetails.getCvv() == null) {
                    log.error("Invalid card details for order: {}", order.getOrderNumber());
                    return false;
                }

                // Mock card validation - in real app, use payment gateway
                String cleanCardNumber = paymentDetails.getCardNumber().replaceAll("\\s", "");
                if (cleanCardNumber.length() < 13) {
                    log.error("Invalid card number for order: {}", order.getOrderNumber());
                    return false;
                }
            }

            // Simulate successful payment
            Thread.sleep(1000); // Simulate processing time
            log.info("Payment processed successfully for order: {}", order.getOrderNumber());
            return true;

        } catch (Exception e) {
            log.error("Payment processing failed for order: {}", order.getOrderNumber(), e);
            return false;
        }
    }

    @Override
    public void sendOrderConfirmationEmail(Long orderId) {
        try {
            Order order = orderRepository.findByIdWithItems(orderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

            User user = order.getUser();
            String customerEmail = user.getEmail();
            String customerName = user.getProfile() != null ? 
                user.getProfile().getFirstName() + " " + user.getProfile().getLastName() : 
                user.getUsername();

            log.info("Sending order confirmation email for order: {} to: {}",
                    order.getOrderNumber(), customerEmail);

            String subject = "Order Confirmation #" + order.getOrderNumber() + " - SheShape";
            String emailBody = buildOrderConfirmationEmailBody(order, customerName);

            // Send HTML email
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(supportEmail);
            helper.setTo(customerEmail);
            helper.setSubject(subject);
            helper.setText(emailBody, true); // true = HTML content

            mailSender.send(message);

            log.info("Order confirmation email sent successfully for order: {}", order.getOrderNumber());

        } catch (Exception e) {
            log.error("Failed to send order confirmation email for order ID: {}", orderId, e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getUserRecentOrders(Long userId, int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        Page<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return orders.getContent().stream()
                .map(OrderDto::new)
                .collect(Collectors.toList());
    }

    // Helper methods

    private String generateOrderNumber() {
        return "ORD-" + System.currentTimeMillis();
    }

    private BigDecimal calculateSubtotal(Cart cart) {
        return cart.getItems().stream()
                .map(item -> {
                    Product product = item.getProduct();
                    // Use discount price if available, otherwise use regular price
                    BigDecimal unitPrice = product.getDiscountPrice() != null && product.getDiscountPrice().compareTo(BigDecimal.ZERO) > 0
                            ? product.getDiscountPrice()
                            : product.getPrice();
                    return unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateShippingAmount(Cart cart, AddressDto shippingAddress) {
        BigDecimal cartTotal = calculateSubtotal(cart);

        // Free shipping over $100
        if (cartTotal.compareTo(new BigDecimal("100")) >= 0) {
            return BigDecimal.ZERO;
        }

        // Calculate shipping based on country
        String country = shippingAddress != null ? shippingAddress.getCountry() : "RW";
        return switch (country.toUpperCase()) {
            case "RW", "RWANDA" -> new BigDecimal("5.00");
            case "US", "CA", "GB" -> new BigDecimal("15.00");
            case "AU", "DE", "FR", "IT", "ES" -> new BigDecimal("20.00");
            default -> new BigDecimal("25.00");
        };
    }

    private BigDecimal calculateTaxAmount(BigDecimal subtotal) {
        // Simple tax calculation - 10%
        return subtotal.multiply(new BigDecimal("0.10"));
    }

    private LocalDateTime calculateEstimatedDeliveryDate() {
        // Simple calculation - 5-7 business days
        return LocalDateTime.now().plusDays(7);
    }

    private String getProductMainImageUrl(Product product) {
        if (product.getImages() != null && !product.getImages().isEmpty()) {
            return product.getImages().stream()
                    .filter(img -> img.isMain())
                    .findFirst()
                    .map(img -> img.getImageUrl())
                    .orElse(product.getImages().get(0).getImageUrl());
        }
        return null;
    }

    /**
     * Builds the order confirmation email body
     */
    private String buildOrderConfirmationEmailBody(Order order, String customerName) {
        try {
            // Read HTML template
            String template = readHtmlTemplate();
            
            // Replace placeholders
            template = template.replace("{{customerName}}", customerName);
            template = template.replace("{{orderNumber}}", order.getOrderNumber());
            template = template.replace("{{orderDate}}", order.getCreatedAt().format(DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a")));
            template = template.replace("{{orderStatus}}", formatOrderStatus(order.getStatus()));
            template = template.replace("{{paymentStatus}}", formatPaymentStatus(order.getPaymentStatus()));
            
            // Build order items HTML
            StringBuilder orderItemsHtml = new StringBuilder();
            for (OrderItem item : order.getItems()) {
                orderItemsHtml.append(buildOrderItemHtml(item));
            }
            template = template.replace("{{orderItems}}", orderItemsHtml.toString());
            
            // Financial details
            template = template.replace("{{subtotal}}", order.getSubtotal().toString());
            template = template.replace("{{shipping}}", 
                order.getShippingAmount().compareTo(BigDecimal.ZERO) == 0 ? "FREE" : "$" + order.getShippingAmount().toString());
            
            // Tax row (conditional)
            String taxRow = "";
            if (order.getTaxAmount().compareTo(BigDecimal.ZERO) > 0) {
                taxRow = "<tr><td style=\"padding: 8px 0;\"><p style=\"margin: 0; color: #6b7280; font-size: 15px;\">Tax</p></td>" +
                        "<td style=\"padding: 8px 0; text-align: right;\"><p style=\"margin: 0; color: #1f2937; font-size: 15px; font-weight: 600;\">$" + 
                        order.getTaxAmount().toString() + "</p></td></tr>";
            }
            template = template.replace("{{taxRow}}", taxRow);
            
            template = template.replace("{{totalAmount}}", order.getTotalAmount().toString());
            
            // Shipping address
            template = template.replace("{{shippingAddress}}", 
                order.getShippingAddress() != null ? order.getShippingAddress().replace("\n", "<br>") : "N/A");
            
            // Estimated delivery
            String deliverySection = "";
            String estimatedDelivery = "within 5-7 business days";
            if (order.getEstimatedDeliveryDate() != null) {
                estimatedDelivery = order.getEstimatedDeliveryDate().format(DateTimeFormatter.ofPattern("MMM dd, yyyy"));
                deliverySection = "<tr><td style=\"padding: 0 30px 30px 30px;\">" +
                    "<div style=\"background-color: #ecfdf5; border-left: 4px solid #10b981; border-radius: 8px; padding: 20px;\">" +
                    "<p style=\"margin: 0; color: #065f46; font-size: 15px;\"><strong>📅 Estimated Delivery:</strong> " + 
                    estimatedDelivery + "</p></div></td></tr>";
            }
            template = template.replace("{{deliverySection}}", deliverySection);
            template = template.replace("{{estimatedDelivery}}", estimatedDelivery);
            
            return template;
            
        } catch (Exception e) {
            log.error("Failed to build HTML email template, falling back to plain text", e);
            return buildPlainTextEmailBody(order, customerName);
        }
    }
    
    private String buildOrderItemHtml(OrderItem item) {
        StringBuilder html = new StringBuilder();
        
        html.append("<table role=\"presentation\" style=\"width: 100%; border-collapse: collapse; margin-bottom: 20px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;\">");
        html.append("<tr>");
        
        // Product Image
        html.append("<td style=\"width: 100px; padding: 15px;\">");
        if (item.getProductImageUrl() != null && !item.getProductImageUrl().isEmpty()) {
            html.append("<img src=\"").append(item.getProductImageUrl()).append("\" ")
                .append("alt=\"").append(item.getProductName()).append("\" ")
                .append("style=\"width: 80px; height: 80px; object-fit: cover; border-radius: 8px; display: block;\">");
        } else {
            html.append("<div style=\"width: 80px; height: 80px; background-color: #f3f4f6; border-radius: 8px; display: flex; align-items: center; justify-content: center;\">");
            html.append("<span style=\"color: #9ca3af; font-size: 12px;\">No Image</span>");
            html.append("</div>");
        }
        html.append("</td>");
        
        // Product Details
        html.append("<td style=\"padding: 15px;\">");
        html.append("<p style=\"margin: 0 0 5px 0; color: #1f2937; font-size: 16px; font-weight: 600;\">")
            .append(item.getProductName()).append("</p>");
        
        if (item.getProductCategory() != null && !item.getProductCategory().isEmpty()) {
            html.append("<p style=\"margin: 0 0 8px 0; color: #6b7280; font-size: 13px;\">")
                .append(item.getProductCategory()).append("</p>");
        }
        
        html.append("<p style=\"margin: 0; color: #4b5563; font-size: 14px;\">")
            .append("Quantity: <strong>").append(item.getQuantity()).append("</strong></p>");
        html.append("</td>");
        
        // Price
        html.append("<td style=\"padding: 15px; text-align: right; vertical-align: middle;\">");
        html.append("<p style=\"margin: 0 0 5px 0; color: #6b7280; font-size: 13px;\">$")
            .append(item.getPrice()).append(" each</p>");
        html.append("<p style=\"margin: 0; color: #ec4899; font-size: 18px; font-weight: bold;\">$")
            .append(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()))).append("</p>");
        html.append("</td>");
        
        html.append("</tr>");
        html.append("</table>");
        
        return html.toString();
    }
    
    private String readHtmlTemplate() {
        try {
            ClassPathResource resource = new ClassPathResource("templates/order-confirmation-email.html");
            return new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            log.error("Failed to read HTML email template", e);
            throw new RuntimeException("Email template not found");
        }
    }
    
    private String buildPlainTextEmailBody(Order order, String customerName) {
        // Fallback plain text version
        StringBuilder emailBody = new StringBuilder();
        emailBody.append("Dear ").append(customerName).append(",\n\n");
        emailBody.append("Thank you for your order!\n");
        emailBody.append("We're excited to help you on your fitness journey.\n\n");
        emailBody.append("=== ORDER CONFIRMATION ===\n");
        emailBody.append("Order Number: ").append(order.getOrderNumber()).append("\n");
        emailBody.append("Order Date: ").append(order.getCreatedAt().format(DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a"))).append("\n");
        emailBody.append("Order Status: ").append(formatOrderStatus(order.getStatus())).append("\n");
        emailBody.append("Payment Status: ").append(formatPaymentStatus(order.getPaymentStatus())).append("\n\n");
        
        if (order.getShippingAddress() != null) {
            emailBody.append("=== SHIPPING ADDRESS ===\n");
            emailBody.append(order.getShippingAddress()).append("\n\n");
        }
        
        emailBody.append("=== ORDER ITEMS ===\n");
        for (OrderItem item : order.getItems()) {
            emailBody.append("• ").append(item.getProductName()).append("\n");
            emailBody.append("  Quantity: ").append(item.getQuantity()).append("\n");
            emailBody.append("  Price: $").append(item.getPrice()).append(" each\n");
            emailBody.append("  Subtotal: $").append(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()))).append("\n\n");
        }
        
        emailBody.append("=== ORDER TOTAL ===\n");
        emailBody.append("Subtotal: $").append(order.getSubtotal()).append("\n");
        if (order.getTaxAmount().compareTo(BigDecimal.ZERO) > 0) {
            emailBody.append("Tax: $").append(order.getTaxAmount()).append("\n");
        }
        if (order.getShippingAmount().compareTo(BigDecimal.ZERO) > 0) {
            emailBody.append("Shipping: $").append(order.getShippingAmount()).append("\n");
        } else {
            emailBody.append("Shipping: FREE\n");
        }
        emailBody.append("TOTAL: $").append(order.getTotalAmount()).append("\n\n");
        
        return emailBody.toString();
    }
    
    /**
     * Helper method to format order status for display
     */
    private String formatOrderStatus(Order.OrderStatus status) {
        return switch (status) {
            case PENDING -> "Pending";
            case CONFIRMED -> "Confirmed";
            case PROCESSING -> "Processing";
            case SHIPPED -> "Shipped";
            case DELIVERED -> "Delivered";
            case CANCELLED -> "Cancelled";
            case RETURNED -> "Returned";
            case REFUNDED -> "Refunded";
        };
    }

    /**
     * Helper method to format payment status for display
     */
    private String formatPaymentStatus(Order.PaymentStatus status) {
        return switch (status) {
            case PENDING -> "Pending";
            case PAID -> "Paid";
            case FAILED -> "Failed";
            case CANCELLED -> "Cancelled";
            case REFUNDED -> "Refunded";
            case PARTIAL_REFUND -> "Partially Refunded";
        };
    }

    /**
     * Helper method to format payment method for display
     */
    private String formatPaymentMethod(Order.PaymentMethod method) {
        return switch (method) {
            case CREDIT_CARD -> "Credit Card";
            case DEBIT_CARD -> "Debit Card";
            case PAYPAL -> "PayPal";
            case BANK_TRANSFER -> "Bank Transfer";
            case CASH_ON_DELIVERY -> "Cash on Delivery";
            case DIGITAL_WALLET -> "Digital Wallet";
        };
    }
    
    @Override
    public OrderDto unifiedCheckout(Long userId, UnifiedCheckoutRequestDto request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        PaymentMethod paymentMethod = paymentMethodRepository.findById(request.getPaymentMethodId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));

        if (!paymentMethod.getIsActive()) {
            throw new BadRequestException("Selected payment method is not available");
        }

        switch (request.getCheckoutType()) {
            case PRODUCT:
                return checkoutProduct(user, request, paymentMethod);
            case PROGRAM:
                return checkoutProgram(user, request, paymentMethod);
            case NUTRITION:
                return checkoutNutrition(user, request, paymentMethod);
            case SUBSCRIPTION:
                return checkoutSubscription(user, request, paymentMethod);
            default:
                throw new BadRequestException("Invalid checkout type");
        }
    }

    private OrderDto checkoutProduct(User user, UnifiedCheckoutRequestDto request, PaymentMethod paymentMethod) {
        Cart cart = cartRepository.findByUserIdWithItems(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot checkout with empty cart");
        }

        BigDecimal subtotal = calculateSubtotal(cart);
        BigDecimal shipping = calculateShippingAmount(cart, request.getShippingAddress());
        BigDecimal tax = calculateTaxAmount(subtotal);
        BigDecimal total = subtotal.add(shipping).add(tax);

        Order order = Order.builder()
                .user(user)
                .orderNumber(generateOrderNumber())
                .status(Order.OrderStatus.PENDING)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .paymentMethod(Order.PaymentMethod.BANK_TRANSFER)
                .paymentMethodUsed(paymentMethod)
                .paymentAccountNumber(request.getPaymentAccountNumber())
                .paymentReference(request.getPaymentReference())
                .shippingAddress(request.getShippingAddress().toFormattedString())
                .billingAddress(request.getBillingAddress() != null ?
                        request.getBillingAddress().toFormattedString() :
                        request.getShippingAddress().toFormattedString())
                .subtotal(subtotal)
                .taxAmount(tax)
                .shippingAmount(shipping)
                .totalAmount(total)
                .customerNotes(request.getCustomerNotes())
                .items(new ArrayList<>())
                .build();

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productId(product.getId())
                    .productSku(product.getSku())
                    .quantity(cartItem.getQuantity())
                    .price(product.getPrice())
                    .discountPrice(product.getDiscountPrice())
                    .productName(product.getName())
                    .productDescription(product.getDescription())
                    .productCategory(product.getCategories() != null && !product.getCategories().isEmpty() ?
                            String.join(", ", product.getCategories()) : null)
                    .productImageUrl(getProductMainImageUrl(product))
                    .build();

            order.getItems().add(orderItem);
            
            if (!productService.updateInventory(product.getId(), cartItem.getQuantity())) {
                throw new BadRequestException("Failed to update inventory for product: " + product.getName());
            }
        }

        Order savedOrder = orderRepository.save(order);
        cartService.clearCart(user.getId());
        
        try {
            sendOrderConfirmationEmail(savedOrder.getId());
        } catch (Exception e) {
            log.warn("Failed to send order confirmation email", e);
        }

        return new OrderDto(savedOrder);
    }

    private OrderDto checkoutProgram(User user, UnifiedCheckoutRequestDto request, PaymentMethod paymentMethod) {
        // CRITICAL FIX: Actually enroll the user in the program
        UserGymProgramDto enrollment = gymProgramService.purchaseGymProgram(user.getId(), request.getProgramId());
        
        // Get program details for order
        GymProgramDto program = gymProgramService.getGymProgramById(request.getProgramId());
        
        // Create order record
        Order order = Order.builder()
                .user(user)
                .orderNumber(generateOrderNumber())
                .status(Order.OrderStatus.CONFIRMED)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .paymentMethod(Order.PaymentMethod.BANK_TRANSFER)
                .paymentMethodUsed(paymentMethod)
                .paymentAccountNumber(request.getPaymentAccountNumber())
                .paymentReference(request.getPaymentReference())
                .subtotal(program.getPrice())
                .taxAmount(BigDecimal.ZERO)
                .shippingAmount(BigDecimal.ZERO)
                .totalAmount(program.getPrice())
                .customerNotes(request.getCustomerNotes())
                .items(new ArrayList<>())
                .build();

        Order savedOrder = orderRepository.save(order);
        
        log.info("Program enrollment order created: {} for user: {} program: {}", 
                 savedOrder.getOrderNumber(), user.getId(), program.getTitle());
        
        return new OrderDto(savedOrder);
    }

    private OrderDto checkoutNutrition(User user, UnifiedCheckoutRequestDto request, PaymentMethod paymentMethod) {
        // CRITICAL FIX: Actually enroll the user in the nutrition plan
        UserNutritionPlanDto enrollment = nutritionPlanService.purchaseNutritionPlan(user.getId(), request.getNutritionPlanId());
        
        // Get plan details for order
        NutritionPlanDto plan = nutritionPlanService.getNutritionPlanById(request.getNutritionPlanId());
        
        // Create order record
        Order order = Order.builder()
                .user(user)
                .orderNumber(generateOrderNumber())
                .status(Order.OrderStatus.CONFIRMED)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .paymentMethod(Order.PaymentMethod.BANK_TRANSFER)
                .paymentMethodUsed(paymentMethod)
                .paymentAccountNumber(request.getPaymentAccountNumber())
                .paymentReference(request.getPaymentReference())
                .subtotal(plan.getPrice())
                .taxAmount(BigDecimal.ZERO)
                .shippingAmount(BigDecimal.ZERO)
                .totalAmount(plan.getPrice())
                .customerNotes(request.getCustomerNotes())
                .items(new ArrayList<>())
                .build();

        Order savedOrder = orderRepository.save(order);
        
        log.info("Nutrition plan enrollment order created: {} for user: {} plan: {}", 
                 savedOrder.getOrderNumber(), user.getId(), plan.getTitle());
        
        return new OrderDto(savedOrder);
    }

    private OrderDto checkoutSubscription(User user, UnifiedCheckoutRequestDto request, PaymentMethod paymentMethod) {
        Order order = Order.builder()
                .user(user)
                .orderNumber(generateOrderNumber())
                .status(Order.OrderStatus.CONFIRMED)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .paymentMethod(Order.PaymentMethod.BANK_TRANSFER)
                .paymentMethodUsed(paymentMethod)
                .paymentAccountNumber(request.getPaymentAccountNumber())
                .paymentReference(request.getPaymentReference())
                .subtotal(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .shippingAmount(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .customerNotes(request.getCustomerNotes())
                .items(new ArrayList<>())
                .build();

        Order savedOrder = orderRepository.save(order);
        return new OrderDto(savedOrder);
    }
}