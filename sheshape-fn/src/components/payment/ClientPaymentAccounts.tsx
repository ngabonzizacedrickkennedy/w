'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-toastify';
import { clientPaymentAccountService, paymentMethodService } from '@/services/paymentService';
import { ClientPaymentAccountDto, PaymentMethodDto } from '@/types/payment';

export function ClientPaymentAccounts() {
  const [accounts, setAccounts] = useState<ClientPaymentAccountDto[]>([]);
  const [availableMethods, setAvailableMethods] = useState<PaymentMethodDto[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    paymentMethodId: 0,
    accountNumber: '',
    accountHolderName: ''
  });

  useEffect(() => {
    loadAccounts();
    loadAvailableMethods();
  }, []);

  const loadAccounts = async () => {
    try {
      const data = await clientPaymentAccountService.getMyAccounts();
      setAccounts(data);
    } catch (error) {
      toast.error('Failed to load accounts');
    }
  };

  const loadAvailableMethods = async () => {
    try {
      // In real app, you'd get methods from specific providers
      // For now, we'll need to fetch from all providers the client is enrolled with
      const data = await paymentMethodService.getMyPaymentMethods();
      setAvailableMethods(data);
    } catch (error) {
      console.error('Failed to load payment methods');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await clientPaymentAccountService.updateAccount(editingId, formData);
        toast.success('Account updated');
      } else {
        await clientPaymentAccountService.addAccount(formData);
        toast.success('Account added');
      }
      resetForm();
      loadAccounts();
    } catch (error) {
      toast.error('Failed to save account');
    }
  };

  const handleEdit = (account: ClientPaymentAccountDto) => {
    setEditingId(account.id!);
    setFormData({
      paymentMethodId: account.paymentMethodId,
      accountNumber: account.accountNumber,
      accountHolderName: account.accountHolderName || ''
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this account?')) return;
    try {
      await clientPaymentAccountService.deleteAccount(id);
      toast.success('Account deleted');
      loadAccounts();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await clientPaymentAccountService.setDefaultAccount(id);
      toast.success('Default account updated');
      loadAccounts();
    } catch (error) {
      toast.error('Failed to update default');
    }
  };

  const resetForm = () => {
    setFormData({ paymentMethodId: 0, accountNumber: '', accountHolderName: '' });
    setEditingId(null);
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Payment Accounts</h2>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Account
        </Button>
      </div>

      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Edit' : 'Add'} Payment Account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Payment Method</Label>
                <select
                  className="w-full border rounded p-2"
                  value={formData.paymentMethodId}
                  onChange={(e) => setFormData({ ...formData, paymentMethodId: Number(e.target.value) })}
                  required
                >
                  <option value={0}>Select payment method</option>
                  {availableMethods.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.name} ({method.ownerName})
                    </option>
                  ))}
                </select>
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
                <Label>Account Holder Name (Optional)</Label>
                <Input
                  value={formData.accountHolderName}
                  onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                  placeholder="Your name"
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
        {accounts.map((account) => (
          <Card key={account.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold">{account.paymentMethodName}</p>
                <p className="text-sm text-gray-600">{account.accountNumber}</p>
                {account.accountHolderName && (
                  <p className="text-xs text-gray-500">{account.accountHolderName}</p>
                )}
                {account.isDefault && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Default</span>
                )}
              </div>
              <div className="flex gap-2">
                {!account.isDefault && (
                  <Button size="sm" variant="outline" onClick={() => handleSetDefault(account.id!)}>
                    <Check className="h-4 w-4" />
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => handleEdit(account)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(account.id!)}>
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