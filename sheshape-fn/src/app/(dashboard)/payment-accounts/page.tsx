// sheshape-fn/src/app/(dashboard)/payment-accounts/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Star } from "lucide-react";
import { clientPaymentAccountService, ClientPaymentAccount, ClientPaymentAccountFormData } from "@/services/clientPaymentAccountService";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";

export default function PaymentAccountsPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<ClientPaymentAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<ClientPaymentAccountFormData>({
    accountType: 'MOBILE_MONEY',
    accountNumber: '',
    accountName: '',
    isDefault: false
  });

  useEffect(() => {
    if (user?.role === 'CLIENT') {
      fetchAccounts();
    }
  }, [user]);

  const fetchAccounts = async () => {
    try {
      setIsLoading(true);
      const data = await clientPaymentAccountService.getMyAccounts();
      setAccounts(data);
    } catch (error) {
      toast.error("Failed to load payment accounts");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await clientPaymentAccountService.addAccount(formData);
      toast.success("Payment account added!");
      setShowAddForm(false);
      setFormData({ accountType: 'MOBILE_MONEY', accountNumber: '', accountName: '', isDefault: false });
      fetchAccounts();
    } catch (error) {
      toast.error("Failed to add payment account");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this payment account?")) return;
    try {
      await clientPaymentAccountService.deleteAccount(id);
      toast.success("Account deleted");
      fetchAccounts();
    } catch (error) {
      toast.error("Failed to delete account");
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await clientPaymentAccountService.setDefaultAccount(id);
      toast.success("Default account updated");
      fetchAccounts();
    } catch (error) {
      toast.error("Failed to set default account");
    }
  };

  if (isLoading) return <div className="flex justify-center p-8">Loading...</div>;

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Payment Accounts</h1>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Account
        </Button>
      </div>

      {showAddForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Add New Payment Account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Account Type</Label>
                <Select value={formData.accountType} onValueChange={(value: any) => setFormData({...formData, accountType: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                    <SelectItem value="BANK_ACCOUNT">Bank Account</SelectItem>
                    <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                    <SelectItem value="DEBIT_CARD">Debit Card</SelectItem>
                    <SelectItem value="PAYPAL">PayPal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Account Number</Label>
                <Input
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                  required
                />
              </div>

              <div>
                <Label>Account Name (Optional)</Label>
                <Input
                  value={formData.accountName}
                  onChange={(e) => setFormData({...formData, accountName: e.target.value})}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit">Add Account</Button>
                <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {accounts.map((account) => (
          <Card key={account.id}>
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{account.accountType.replace('_', ' ')}</h3>
                  {account.isDefault && <Badge variant="default"><Star className="h-3 w-3" /></Badge>}
                </div>
                <p className="text-sm text-gray-600">{account.accountNumber}</p>
                {account.accountName && <p className="text-xs text-gray-500">{account.accountName}</p>}
              </div>
              <div className="flex gap-2">
                {!account.isDefault && (
                  <Button variant="outline" size="sm" onClick={() => handleSetDefault(account.id)}>
                    Set Default
                  </Button>
                )}
                <Button variant="destructive" size="sm" onClick={() => handleDelete(account.id)}>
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