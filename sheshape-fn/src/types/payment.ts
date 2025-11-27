export interface PaymentMethodDto {
  id: number;
  name: string;
  accountNumber: string;
  logoUrl?: string;
  type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'MOBILE_MONEY' | 'BANK_TRANSFER' | 'CRYPTO' | 'OTHER';
  isActive: boolean;
  instructions?: string;
  ownerId: number;
  ownerName: string;
  createdAt: string;
}

export interface ClientPaymentAccountDto {
  id?: number;
  paymentMethodId: number;
  accountNumber: string;
  accountHolderName?: string;
  isDefault?: boolean;
  paymentMethodName?: string;
  paymentMethodType?: string;
  createdAt?: string;
}