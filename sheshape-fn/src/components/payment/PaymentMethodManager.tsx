'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Power, PowerOff, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'react-toastify';
import { paymentMethodService } from '@/services/paymentService';
import { PaymentMethodDto } from '@/types/payment';
import Image from 'next/image';

export function PaymentMethodManager() {
  const [methods, setMethods] = useState<PaymentMethodDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    accountNumber: string;
    type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'MOBILE_MONEY' | 'BANK_TRANSFER' | 'CRYPTO' | 'OTHER';
    instructions: string;
  }>({
    name: '',
    accountNumber: '',
    type: 'MOBILE_MONEY',
    instructions: ''
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    loadMethods();
  }, []);

  const loadMethods = async () => {
    try {
      const data = await paymentMethodService.getMyPaymentMethods();
      setMethods(data);
    } catch (error) {
      toast.error('Failed to load payment methods');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formDataToSend = new FormData();
    const dto = {
      name: formData.name,
      accountNumber: formData.accountNumber,
      type: formData.type,
      instructions: formData.instructions
    };
    formDataToSend.append('data', new Blob([JSON.stringify(dto)], { type: 'application/json' }));
    
    if (logoFile) {
      formDataToSend.append('logo', logoFile);
    }

    try {
      if (editingId) {
        await paymentMethodService.updatePaymentMethod(editingId, formDataToSend);
        toast.success('Payment method updated');
      } else {
        await paymentMethodService.createPaymentMethod(formDataToSend);
        toast.success('Payment method created');
      }
      resetForm();
      loadMethods();
    } catch (error) {
      toast.error('Failed to save payment method');
    }
  };

  const handleEdit = (method: PaymentMethodDto) => {
    setEditingId(method.id);
    setFormData({
      name: method.name,
      accountNumber: method.accountNumber,
      type: method.type,
      instructions: method.instructions || ''
    });
    setLogoPreview(method.logoUrl || null);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this payment method?')) return;
    try {
      await paymentMethodService.deletePaymentMethod(id);
      toast.success('Payment method deleted');
      loadMethods();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      await paymentMethodService.toggleActive(id);
      toast.success('Status updated');
      loadMethods();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', accountNumber: '', type: 'MOBILE_MONEY', instructions: '' });
    setLogoFile(null);
    setLogoPreview(null);
    setEditingId(null);
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Payment Methods</h2>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Payment Method
        </Button>
      </div>

      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit' : 'Create'} Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Method Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., MTN Mobile Money"
                  required
                />
              </div>

              <div>
                <Label>Account Number</Label>
                <Input
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  placeholder="Your account number"
                  required
                />
              </div>

              <div>
                <Label>Type</Label>
                <Select value={formData.type} onValueChange={(v: 'CREDIT_CARD' | 'DEBIT_CARD' | 'MOBILE_MONEY' | 'BANK_TRANSFER' | 'CRYPTO' | 'OTHER') => setFormData({ ...formData, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                    <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                    <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                    <SelectItem value="DEBIT_CARD">Debit Card</SelectItem>
                    <SelectItem value="CRYPTO">Cryptocurrency</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Logo</Label>
                <div className="space-y-2">
                  <Input type="file" accept="image/*" onChange={handleLogoChange} />
                  {logoPreview && (
                    <div className="relative w-20 h-20">
                      <Image src={logoPreview} alt="Logo preview" fill className="object-contain rounded" />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label>Instructions (Optional)</Label>
                <Textarea
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  placeholder="Payment instructions for clients"
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {methods.map((method) => (
          <Card key={method.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {method.logoUrl && (
                  <div className="relative w-12 h-12">
                    <Image src={method.logoUrl} alt={method.name} fill className="object-contain rounded" />
                  </div>
                )}
                <div>
                  <p className="font-semibold">{method.name}</p>
                  <p className="text-sm text-gray-600">{method.accountNumber}</p>
                  <p className="text-xs text-gray-500">{method.type}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(method)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleActive(method.id)}
                >
                  {method.isActive ? <Power className="h-4 w-4" /> : <PowerOff className="h-4 w-4" />}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(method.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}