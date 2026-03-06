import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/authStore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bell, CreditCard, Edit, Plus, Shield, Store, Trash2, Truck, Users } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";

// Mock data - replace with real API calls
const adminUsers = [
  { id: "1", name: "Super Admin", email: "admin@solartech.com", role: "Super Admin", status: "Active", lastLogin: "2 hours ago" },
  { id: "2", name: "Sub Admin", email: "subadmin@solartech.com", role: "Sub Admin", status: "Active", lastLogin: "1 day ago" },
  { id: "3", name: "John Doe", email: "john@solartech.com", role: "Sub Admin", status: "Inactive", lastLogin: "1 week ago" },
];

const shippingZones = [
  { id: "1", name: "North America", countries: ["US", "CA", "MX"], rate: "₦15.00", status: "Active" },
  { id: "2", name: "Europe", countries: ["UK", "DE", "FR"], rate: "₦25.00", status: "Active" },
  { id: "3", name: "Asia Pacific", countries: ["JP", "AU", "SG"], rate: "₦30.00", status: "Active" },
];

const paymentMethods = [
  { id: "1", name: "Credit Card", status: "Active", fee: "2.9% + ₦0.30" },
  { id: "2", name: "PayPal", status: "Active", fee: "3.5%" },
  { id: "3", name: "Bank Transfer", status: "Inactive", fee: "1.5%" },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const [users, setUsers] = useState(adminUsers);
  const [zones, setZones] = useState(shippingZones);
  const [paymentMethodsList, setPaymentMethodsList] = useState(paymentMethods);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "Sub Admin" });
  const { user: currentUser } = useAuthStore();

  const handleSaveGeneral = () => {
    toast({
      title: "Settings Saved",
      description: "General settings have been updated successfully.",
    });
  };

  const handleSaveShipping = () => {
    toast({
      title: "Settings Saved",
      description: "Shipping settings have been updated successfully.",
    });
  };

  const handleSavePayment = () => {
    toast({
      title: "Settings Saved",
      description: "Payment settings have been updated successfully.",
    });
  };

  const handleSaveNotifications = () => {
    toast({
      title: "Settings Saved",
      description: "Notification preferences have been updated successfully.",
    });
  };

  const handleSaveSecurity = () => {
    toast({
      title: "Settings Saved",
      description: "Security settings have been updated successfully.",
    });
  };

  const handleAddUser = () => {
    setIsAddDialogOpen(true);
  };
  const handleAddUserSave = () => {
    setUsers(prev => [
      ...prev,
      {
        id: (prev.length + 1).toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: "Active",
        lastLogin: "-"
      }
    ]);
    setIsAddDialogOpen(false);
    setNewUser({ name: "", email: "", role: "Sub Admin" });
    toast({ title: "User Added", description: `${newUser.name} has been added as ${newUser.role}.` });
  };

  const handleAddZone = () => {
    toast({
      title: "Add Shipping Zone",
      description: "Opening form to add a new shipping zone.",
    });
  };

  const handleEditZone = (zone: any) => {
    toast({
      title: "Edit Zone",
      description: `Editing shipping zone: ${zone.name}.`,
    });
  };

  const handleDeleteZone = (zone: any) => {
    toast({
      title: "Zone Deleted",
      description: `Shipping zone ${zone.name} has been deleted.`,
      variant: "destructive",
    });
  };

  const handleEditUser = (user: any) => {
    toast({
      title: "Edit User",
      description: `Editing user: ${user.name}.`,
    });
  };

  const handleResetPassword = (user: any) => {
    toast({
      title: "Password Reset",
      description: `Password reset link sent to ${user.email}.`,
    });
  };

  const handleDeactivateUser = (user: any) => {
    toast({
      title: "User Deactivated",
      description: `${user.name} has been deactivated.`,
      variant: "destructive",
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">
          Configure your store settings and preferences
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="shipping">Shipping</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Store className="h-5 w-5" />
                <CardTitle>Store Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="storeName">Store Name</Label>
                  <Input id="storeName" defaultValue="SolarTech Energy Solutions" />
                </div>
                <div>
                  <Label htmlFor="storeUrl">Store URL</Label>
                  <Input id="storeUrl" defaultValue="https://solartech.com" />
                </div>
              </div>
              
              <div>
                <Label htmlFor="storeDescription">Store Description</Label>
                <Textarea 
                  id="storeDescription" 
                  defaultValue="Leading provider of solar energy solutions for residential and commercial applications."
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" defaultValue="+1 (555) 123-4567" />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" defaultValue="contact@solartech.com" />
                </div>
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select defaultValue="usd">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usd">USD - US Dollar</SelectItem>
                      <SelectItem value="cad">CAD - Canadian Dollar</SelectItem>
                      <SelectItem value="eur">EUR - Euro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="address">Business Address</Label>
                <Textarea 
                  id="address" 
                  defaultValue="123 Solar Street, Green Valley, CA 90210"
                  rows={2}
                />
              </div>
              
              <Button onClick={handleSaveGeneral}>Save General Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipping Settings */}
        <TabsContent value="shipping" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Truck className="h-5 w-5" />
                  <CardTitle>Shipping Zones & Rates</CardTitle>
                </div>
                <Button onClick={handleAddZone}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Zone
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Zone Name</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shippingZones.map((zone) => (
                    <TableRow key={zone.id}>
                      <TableCell className="font-medium">{zone.name}</TableCell>
                      <TableCell>{zone.region}</TableCell>
                      <TableCell>{zone.rate}</TableCell>
                      <TableCell>{zone.method}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => handleEditZone(zone)}>Edit Zone</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteZone(zone)}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Zone
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Free Shipping Threshold</Label>
                  <p className="text-sm text-muted-foreground">Minimum order amount for free shipping</p>
                </div>
                <Input className="w-32" defaultValue="500" />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable Local Pickup</Label>
                  <p className="text-sm text-muted-foreground">Allow customers to pick up orders</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <Button onClick={handleSaveShipping}>Save Shipping Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Settings */}
        <TabsContent value="payments" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5" />
                <CardTitle>Payment Gateway Configuration</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Stripe</h3>
                    <p className="text-sm text-muted-foreground">Credit cards, Apple Pay, Google Pay</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-success text-success-foreground">Active</Badge>
                    <Switch defaultChecked />
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">PayPal</h3>
                    <p className="text-sm text-muted-foreground">PayPal payments and PayPal Credit</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-success text-success-foreground">Active</Badge>
                    <Switch defaultChecked />
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">Bank Transfer</h3>
                    <p className="text-sm text-muted-foreground">Direct bank transfers for large orders</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-muted text-muted-foreground">Inactive</Badge>
                    <Switch />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-medium">Payment Terms</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="taxRate">Tax Rate (%)</Label>
                    <Input id="taxRate" defaultValue="8.5" />
                  </div>
                  <div>
                    <Label htmlFor="processingFee">Processing Fee (%)</Label>
                    <Input id="processingFee" defaultValue="2.9" />
                  </div>
                </div>
              </div>
              
              <Button onClick={handleSavePayment}>Save Payment Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Management */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <CardTitle>Admin Users</CardTitle>
                </div>
                {currentUser?.role === "superadmin" && (
                  <Button onClick={handleAddUser}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add User
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>
                        <Badge className="bg-success text-success-foreground">
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.lastLogin}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => handleEditUser(user)}>Edit User</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleResetPassword(user)}>Reset Password</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDeactivateUser(user)}>
                              Deactivate User
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <CardTitle>Notification Preferences</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>New Order Notifications</Label>
                    <p className="text-sm text-muted-foreground">Get notified when new orders are placed</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Low Stock Alerts</Label>
                    <p className="text-sm text-muted-foreground">Alert when product stock is low</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Daily Sales Reports</Label>
                    <p className="text-sm text-muted-foreground">Daily email with sales summary</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Customer Support Tickets</Label>
                    <p className="text-sm text-muted-foreground">Notifications for new support requests</p>
                  </div>
                  <Switch />
                </div>
              </div>
              
              <div>
                <Label htmlFor="notificationEmail">Notification Email</Label>
                <Input id="notificationEmail" defaultValue={currentUser?.email || "admin@solartech.com"} />
              </div>
              
              <Button onClick={handleSaveNotifications}>Save Notification Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <CardTitle>Security Settings</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">Require 2FA for all admin accounts</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Session Timeout</Label>
                    <p className="text-sm text-muted-foreground">Auto-logout after inactivity</p>
                  </div>
                  <Select defaultValue="30">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Login Attempt Limit</Label>
                    <p className="text-sm text-muted-foreground">Max failed login attempts before lockout</p>
                  </div>
                  <Input className="w-20" defaultValue="5" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Password Requirements</Label>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div>• Minimum 8 characters</div>
                  <div>• At least one uppercase letter</div>
                  <div>• At least one number</div>
                  <div>• At least one special character</div>
                </div>
              </div>
              
              <Button onClick={handleSaveSecurity}>Save Security Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      {/* Add User Modal */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Sub-Admin</DialogTitle>
          </DialogHeader>
          <form className="space-y-4" onSubmit={e => { e.preventDefault(); handleAddUserSave(); }}>
            <div>
              <Label>Name</Label>
              <Input value={newUser.name} onChange={e => setNewUser(u => ({ ...u, name: e.target.value }))} required />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={newUser.email} onChange={e => setNewUser(u => ({ ...u, email: e.target.value }))} required />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={newUser.role} onValueChange={val => setNewUser(u => ({ ...u, role: val }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sub Admin">Sub Admin</SelectItem>
                  <SelectItem value="Store Manager">Store Manager</SelectItem>
                  <SelectItem value="Customer Support">Customer Support</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} type="button">Cancel</Button>
              <Button type="submit">Add User</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}