"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Edit2, Power, PowerOff } from "lucide-react";
import { paymentMethodService, PaymentMethod, PaymentMethodFormData } from "@/services/paymentMethodService";
import { toast } from "react-toastify";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";

export default function PaymentMethodsPage() {
  const { user } = useAuth();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  
  const [formData, setFormData] = useState<PaymentMethodFormData>({
    name: '',
    type: 'MOBILE_MONEY',
    accountNumber: '',
    instructions: ''
  });

  useEffect(() => {
    if (user && ['TRAINER', 'NUTRITIONIST', 'ADMIN'].includes(user.role)) {
      fetchMethods();
    }
  }, [user]);

  const fetchMethods = async () => {
    try {
      setIsLoading(true);
      const data = await paymentMethodService.getMyPaymentMethods();
      setMethods(data);
    } catch (error) {
      toast.error("Failed to load payment methods");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await paymentMethodService.updatePaymentMethod(editingId, formData, logoFile || undefined);
        toast.success("Payment method updated!");
        setEditingId(null);
      } else {
        await paymentMethodService.createPaymentMethod(formData, logoFile || undefined);
        toast.success("Payment method created!");
      }
      
      setShowAddForm(false);
      setFormData({ name: '', type: 'MOBILE_MONEY', accountNumber: '', instructions: '' });
      setLogoFile(null);
      setLogoPreview("");
      fetchMethods();
    } catch (error) {
      toast.error("Failed to save payment method");
    }
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingId(method.id);
    setFormData({
      name: method.name,
      type: method.type,
      accountNumber: method.accountNumber,
      instructions: method.instructions || ''
    });
    setLogoPreview(method.logoUrl || "");
    setShowAddForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this payment method?")) return;
    try {
      await paymentMethodService.deletePaymentMethod(id);
      toast.success("Payment method deleted");
      fetchMethods();
    } catch (error) {
      toast.error("Failed to delete payment method");
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      await paymentMethodService.toggleActive(id);
      toast.success("Payment method status updated");
      fetchMethods();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const cancelEdit = () => {
    setShowAddForm(false);
    setEditingId(null);
    setFormData({ name: '', type: 'MOBILE_MONEY', accountNumber: '', instructions: '' });
    setLogoFile(null);
    setLogoPreview("");
  };

  if (!user || !['TRAINER', 'NUTRITIONIST', 'ADMIN'].includes(user.role)) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-center text-red-600">Access denied. Only trainers, nutritionists, and admins can manage payment methods.</p>
      </div>
    );
  }

  if (isLoading) return <div className="flex justify-center p-8">Loading...</div>;

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">My Payment Methods</h1>
          <p className="text-gray-600 mt-1">Manage how clients pay you for your services</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Payment Method
        </Button>
      </div>

      {showAddForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Payment Method' : 'Add New Payment Method'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Payment Method Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g., MTN Mobile Money, Bank Transfer"
                  required
                />
              </div>

              <div>
                <Label>Payment Type *</Label>
                <Select value={formData.type} onValueChange={(value: any) => setFormData({...formData, type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                    <SelectItem value="BANK_ACCOUNT">Bank Account</SelectItem>
                    <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                    <SelectItem value="PAYPAL">PayPal</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Account Number *</Label>
                <Input
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                  placeholder="Account number clients will pay to"
                  required
                />
              </div>

              <div>
                <Label>Instructions (Optional)</Label>
                <Textarea
                  value={formData.instructions}
                  onChange={(e) => setFormData({...formData, instructions: e.target.value})}
                  placeholder="Add any special instructions for clients (e.g., 'Include your name in the reference')"
                  rows={3}
                />
              </div>

              <div>
                <Label>Logo/Icon (Optional)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                />
                {logoPreview && (
                  <div className="mt-2">
                    <Image src={logoPreview} alt="Logo preview" width={60} height={60} className="rounded border" />
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button type="submit">{editingId ? 'Update' : 'Create'} Payment Method</Button>
                <Button type="button" variant="outline" onClick={cancelEdit}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {methods.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-gray-500">No payment methods yet. Add one to start receiving payments from clients.</p>
            </CardContent>
          </Card>
        ) : (
          methods.map((method) => (
            <Card key={method.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-3">
                    {method.logoUrl && (
                      <Image src={method.logoUrl} alt={method.name} width={50} height={50} className="rounded border" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{method.name}</h3>
                        {method.isActive ? (
                          <Badge variant="default" className="bg-green-500">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{method.type.replace('_', ' ')}</p>
                      <p className="text-sm font-mono text-gray-700 mt-1">{method.accountNumber}</p>
                      {method.instructions && (
                        <p className="text-xs text-gray-600 mt-2 italic">{method.instructions}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        Created: {new Date(method.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleToggleActive(method.id)}
                      title={method.isActive ? "Deactivate" : "Activate"}
                    >
                      {method.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(method)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(method.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}