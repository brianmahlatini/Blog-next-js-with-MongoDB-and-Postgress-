'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Shield,
  Plus,
  Edit,
  Trash2,
  Users,
  Settings,
  FileText,
  BarChart3,
  Eye,
  EyeOff,
  Save,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface Role {
  id: string;
  name: string;
  description: string;
  color: string;
  permissions: Permission[];
  userCount: number;
  isDefault: boolean;
  isSystem: boolean;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: 'admin' | 'posts' | 'users' | 'analytics' | 'settings';
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'manage';
}

const defaultPermissions: Permission[] = [
  // Admin permissions
  { id: 'admin.dashboard.read', name: 'View Dashboard', description: 'Access admin dashboard', category: 'admin', resource: 'dashboard', action: 'read' },
  { id: 'admin.users.manage', name: 'Manage Users', description: 'Create, edit, delete users', category: 'admin', resource: 'users', action: 'manage' },
  { id: 'admin.roles.manage', name: 'Manage Roles', description: 'Create, edit, delete roles and permissions', category: 'admin', resource: 'roles', action: 'manage' },
  { id: 'admin.settings.manage', name: 'Manage Settings', description: 'Access system settings', category: 'admin', resource: 'settings', action: 'manage' },

  // Posts permissions
  { id: 'posts.create', name: 'Create Posts', description: 'Create new blog posts', category: 'posts', resource: 'posts', action: 'create' },
  { id: 'posts.read', name: 'View Posts', description: 'View all blog posts', category: 'posts', resource: 'posts', action: 'read' },
  { id: 'posts.update', name: 'Edit Posts', description: 'Edit existing blog posts', category: 'posts', resource: 'posts', action: 'update' },
  { id: 'posts.delete', name: 'Delete Posts', description: 'Delete blog posts', category: 'posts', resource: 'posts', action: 'delete' },
  { id: 'posts.publish', name: 'Publish Posts', description: 'Publish and unpublish posts', category: 'posts', resource: 'posts', action: 'manage' },

  // Analytics permissions
  { id: 'analytics.read', name: 'View Analytics', description: 'Access analytics and reports', category: 'analytics', resource: 'analytics', action: 'read' },
  { id: 'analytics.export', name: 'Export Analytics', description: 'Export analytics data', category: 'analytics', resource: 'analytics', action: 'manage' },
];

const defaultRoles: Role[] = [
  {
    id: 'admin',
    name: 'Administrator',
    description: 'Full access to all features and settings',
    color: 'destructive',
    permissions: defaultPermissions,
    userCount: 1,
    isDefault: false,
    isSystem: true,
  },
  {
    id: 'author',
    name: 'Author',
    description: 'Can create and manage blog posts',
    color: 'default',
    permissions: defaultPermissions.filter(p =>
      ['posts.create', 'posts.read', 'posts.update', 'posts.publish', 'analytics.read'].includes(p.id)
    ),
    userCount: 0,
    isDefault: false,
    isSystem: true,
  },
  {
    id: 'reader',
    name: 'Reader',
    description: 'Can only read published content',
    color: 'secondary',
    permissions: defaultPermissions.filter(p => p.id === 'posts.read'),
    userCount: 0,
    isDefault: true,
    isSystem: true,
  },
];

export function RolesManagement() {
  const [roles, setRoles] = useState<Role[]>(defaultRoles);
  const [permissions] = useState<Permission[]>(defaultPermissions);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Role creation/editing state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
    color: 'default',
    permissions: [] as string[],
  });

  const getPermissionIcon = (category: string) => {
    switch (category) {
      case 'admin': return <Settings className="h-4 w-4" />;
      case 'posts': return <FileText className="h-4 w-4" />;
      case 'users': return <Users className="h-4 w-4" />;
      case 'analytics': return <BarChart3 className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const getRoleBadgeVariant = (color: string) => {
    switch (color) {
      case 'destructive': return 'destructive';
      case 'default': return 'default';
      case 'secondary': return 'secondary';
      case 'outline': return 'outline';
      default: return 'outline';
    }
  };

  const handleCreateRole = () => {
    if (!newRole.name.trim()) {
      setMessage({ type: 'error', text: 'Role name is required' });
      return;
    }

    const role: Role = {
      id: newRole.name.toLowerCase().replace(/\s+/g, '-'),
      name: newRole.name,
      description: newRole.description,
      color: newRole.color,
      permissions: permissions.filter(p => newRole.permissions.includes(p.id)),
      userCount: 0,
      isDefault: false,
      isSystem: false,
    };

    setRoles([...roles, role]);
    setNewRole({ name: '', description: '', color: 'default', permissions: [] });
    setIsCreateDialogOpen(false);
    setMessage({ type: 'success', text: 'Role created successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setNewRole({
      name: role.name,
      description: role.description,
      color: role.color,
      permissions: role.permissions.map(p => p.id),
    });
  };

  const handleUpdateRole = () => {
    if (!editingRole || !newRole.name.trim()) {
      setMessage({ type: 'error', text: 'Role name is required' });
      return;
    }

    const updatedRole: Role = {
      ...editingRole,
      name: newRole.name,
      description: newRole.description,
      color: newRole.color,
      permissions: permissions.filter(p => newRole.permissions.includes(p.id)),
    };

    setRoles(roles.map(r => r.id === editingRole.id ? updatedRole : r));
    setEditingRole(null);
    setNewRole({ name: '', description: '', color: 'default', permissions: [] });
    setMessage({ type: 'success', text: 'Role updated successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleDeleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role?.isSystem) {
      setMessage({ type: 'error', text: 'Cannot delete system roles' });
      return;
    }

    setRoles(roles.filter(r => r.id !== roleId));
    setMessage({ type: 'success', text: 'Role deleted successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const togglePermission = (permissionId: string) => {
    setNewRole(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const getPermissionsByCategory = (category: string) => {
    return permissions.filter(p => p.category === category);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading roles and permissions...</div>;
  }

  return (
    <div className="space-y-6">
      {message && (
        <Alert className={message.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Roles</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Roles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {roles.filter(r => r.isSystem).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Custom Roles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {roles.filter(r => !r.isSystem).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Permissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{permissions.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="roles" className="space-y-4">
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="roles">Roles</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
          </TabsList>

          <Dialog open={isCreateDialogOpen || !!editingRole} onOpenChange={(open) => {
            if (!open) {
              setIsCreateDialogOpen(false);
              setEditingRole(null);
              setNewRole({ name: '', description: '', color: 'default', permissions: [] });
            }
          }}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Role
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingRole ? 'Edit Role' : 'Create New Role'}
                </DialogTitle>
                <DialogDescription>
                  {editingRole ? 'Update role information and permissions' : 'Create a new role with specific permissions'}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="roleName" className="text-right">Name</Label>
                  <Input
                    id="roleName"
                    value={newRole.name}
                    onChange={(e) => setNewRole(prev => ({ ...prev, name: e.target.value }))}
                    className="col-span-3"
                    disabled={editingRole?.isSystem}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="roleDescription" className="text-right">Description</Label>
                  <Textarea
                    id="roleDescription"
                    value={newRole.description}
                    onChange={(e) => setNewRole(prev => ({ ...prev, description: e.target.value }))}
                    className="col-span-3"
                    disabled={editingRole?.isSystem}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="roleColor" className="text-right">Color</Label>
                  <Select
                    value={newRole.color}
                    onValueChange={(value) => setNewRole(prev => ({ ...prev, color: value }))}
                    disabled={editingRole?.isSystem}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="secondary">Secondary</SelectItem>
                      <SelectItem value="destructive">Destructive</SelectItem>
                      <SelectItem value="outline">Outline</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <Label>Permissions</Label>
                  <Tabs defaultValue="admin" className="w-full">
                    <TabsList className="grid w-full grid-cols-5">
                      <TabsTrigger value="admin">Admin</TabsTrigger>
                      <TabsTrigger value="posts">Posts</TabsTrigger>
                      <TabsTrigger value="users">Users</TabsTrigger>
                      <TabsTrigger value="analytics">Analytics</TabsTrigger>
                      <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>
                    {(['admin', 'posts', 'users', 'analytics', 'settings'] as const).map(category => (
                      <TabsContent key={category} value={category} className="space-y-2">
                        {getPermissionsByCategory(category).map(permission => (
                          <div key={permission.id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={permission.id}
                              checked={newRole.permissions.includes(permission.id)}
                              onChange={() => togglePermission(permission.id)}
                              className="rounded"
                              disabled={editingRole?.isSystem}
                            />
                            <Label htmlFor={permission.id} className="flex-1">
                              <div className="flex items-center gap-2">
                                {getPermissionIcon(permission.category)}
                                <div>
                                  <div className="font-medium">{permission.name}</div>
                                  <div className="text-sm text-muted-foreground">{permission.description}</div>
                                </div>
                              </div>
                            </Label>
                          </div>
                        ))}
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => {
                  setIsCreateDialogOpen(false);
                  setEditingRole(null);
                  setNewRole({ name: '', description: '', color: 'default', permissions: [] });
                }}>
                  Cancel
                </Button>
                <Button onClick={editingRole ? handleUpdateRole : handleCreateRole}>
                  <Save className="mr-2 h-4 w-4" />
                  {editingRole ? 'Update Role' : 'Create Role'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <TabsContent value="roles" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Roles</CardTitle>
              <CardDescription>Manage user roles and their permissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Users</TableHead>
                      <TableHead>Permissions</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roles.map((role) => (
                      <TableRow key={role.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <Badge variant={getRoleBadgeVariant(role.color)}>
                              {role.name}
                            </Badge>
                            {role.isDefault && (
                              <Badge variant="outline" className="text-xs">
                                Default
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <p className="text-sm text-muted-foreground truncate">
                            {role.description}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{role.userCount}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Shield className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{role.permissions.length}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {role.isSystem ? (
                              <Badge variant="secondary" className="text-xs">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                System
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs text-green-600">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Custom
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditRole(role)}
                              disabled={role.isSystem}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteRole(role.id)}
                              disabled={role.isSystem || role.isDefault}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(['admin', 'posts', 'users', 'analytics', 'settings'] as const).map(category => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 capitalize">
                    {getPermissionIcon(category)}
                    {category}
                  </CardTitle>
                  <CardDescription>
                    {getPermissionsByCategory(category).length} permissions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {getPermissionsByCategory(category).map(permission => (
                    <div key={permission.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{permission.name}</div>
                        <div className="text-xs text-muted-foreground">{permission.description}</div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {permission.action}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}