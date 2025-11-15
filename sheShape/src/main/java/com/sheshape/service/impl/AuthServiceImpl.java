package com.sheshape.service.impl;

import com.sheshape.dto.AuthDTO.AuthRequest;
import com.sheshape.dto.AuthDTO.AuthResponse;
import com.sheshape.dto.AuthDTO.RegistrationRequest;
import com.sheshape.dto.UserDto;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.Authority;
import com.sheshape.model.profile.Profile;
import com.sheshape.model.User;
import com.sheshape.repository.AuthorityRepository;
import com.sheshape.repository.profile.ProfileRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.security.JwtUtil;
import com.sheshape.service.AuthService;
import jakarta.transaction.Transactional;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final AuthorityRepository authorityRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthServiceImpl(
            UserRepository userRepository,
            ProfileRepository profileRepository,
            AuthorityRepository authorityRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.authorityRepository = authorityRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    @Override
    @Transactional
    public UserDto register(RegistrationRequest registrationRequest) {
        if (userRepository.existsByUsername(registrationRequest.getUsername())) {
            throw new BadRequestException("Username is already taken");
        }

        if (userRepository.existsByEmail(registrationRequest.getEmail())) {
            throw new BadRequestException("Email is already in use");
        }

        // CRITICAL FIX: DO NOT assign role on registration
        User user = new User();
        user.setUsername(registrationRequest.getUsername());
        user.setEmail(registrationRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registrationRequest.getPassword()));
        user.setIsActive(true);
        user.setRole(null); // NO ROLE on registration
        user.setTwoFactorEnabled(true);
        user.setTwoFactorVerified(false);
        user.setAuthorityRequestSubmitted(false);
        user.setProfileCompleted(false);

        // No authorities yet
        user.setAuthorities(new HashSet<>());

        User savedUser = userRepository.save(user);

        // Create empty profile
        Profile profile = new Profile();
        profile.setUser(savedUser);
        profileRepository.save(profile);

        return new UserDto(savedUser);
    }

    @Override
    public AuthResponse login(AuthRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // CRITICAL FIX: Only send basic response, NO JWT yet
        // Frontend will handle 2FA flow or direct redirect
        AuthResponse authResponse = new AuthResponse();
        authResponse.setUsername(user.getUsername());
        authResponse.setEmail(user.getEmail());
        authResponse.setRole(user.getRole() != null ? user.getRole().name() : null);
        
        // Don't send JWT token here - will be sent after 2FA or role selection
        return authResponse;
    }

    @Override
    public void logout(String token) {
        // Token blacklisting logic if needed
    }

    @Override
    @Transactional
    public UserDto updatePassword(Long userId, String currentPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        User updatedUser = userRepository.save(user);
        
        return new UserDto(updatedUser);
    }

    @Override
    @Transactional
    public AuthResponse selectRoleAndLogin(String email, String role) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getTwoFactorVerified() == null || !user.getTwoFactorVerified()) {
            throw new BadRequestException("Please verify your email first");
        }

        User.Role selectedRole;
        try {
            selectedRole = User.Role.valueOf(role.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role: " + role);
        }

        // CLIENT role: assign immediately and redirect to profile setup
        if (selectedRole == User.Role.CLIENT) {
            user.setRole(User.Role.CLIENT);
            user.setProfileCompleted(false);
            
            Set<Authority> authorities = new HashSet<>();
            Authority roleAuthority = authorityRepository.findByName("ROLE_CLIENT")
                    .orElseGet(() -> {
                        Authority newAuthority = new Authority("ROLE_CLIENT");
                        return authorityRepository.save(newAuthority);
                    });
            authorities.add(roleAuthority);
            user.setAuthorities(authorities);
            
            userRepository.save(user);
            
            UserDetails userDetails = org.springframework.security.core.userdetails.User
                    .withUsername(user.getEmail())
                    .password(user.getPassword())
                    .authorities("ROLE_CLIENT")
                    .build();
            
            String jwt = jwtUtil.generateToken(userDetails);
            
            AuthResponse response = new AuthResponse();
            response.setToken(jwt);
            response.setUsername(user.getUsername());
            response.setEmail(user.getEmail());
            response.setRole("CLIENT");
            response.setAuthorities("ROLE_CLIENT");
            
            return response;
        } 
        // TRAINER/NUTRITIONIST: DON'T assign role yet, just mark for authority request
        else {
            user.setRole(null); // Still no role until admin approval
            user.setAuthorityRequestSubmitted(false); // Will be set to true when they submit request
            userRepository.save(user);
            
            // Generate temporary JWT for authority request submission
            UserDetails userDetails = org.springframework.security.core.userdetails.User
                    .withUsername(user.getEmail())
                    .password(user.getPassword())
                    .authorities("ROLE_USER") // Temporary authority
                    .build();
            
            String jwt = jwtUtil.generateToken(userDetails);
            
            AuthResponse response = new AuthResponse();
            response.setToken(jwt);
            response.setUsername(user.getUsername());
            response.setEmail(user.getEmail());
            response.setRole(null); // No role yet
            response.setAuthorities("ROLE_USER");
            
            return response;
        }
    }
}