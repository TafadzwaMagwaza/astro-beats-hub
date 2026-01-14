import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductsList } from "@/components/admin/ProductsList";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { ServicesList } from "@/components/admin/ServicesList";
import { 
  Package, 
  ShoppingCart, 
  DollarSign, 
  Briefcase,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  RefreshCw,
  Search,
  Filter,
  Activity
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";

const Admin = () => {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [orders, setOrders] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    activeProjects: 0,
    pendingOrders: 0,
    completedProjects: 0,
    monthlyRevenue: 0,
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) {
        console.error("Auth error:", userError);
        toast({
          title: "Authentication Error",
          description: "Please sign in to access the admin panel.",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      if (!user) {
        toast({
          title: "Not Authenticated",
          description: "Please sign in to access the admin panel.",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }

      // Check admin role - FIXED QUERY
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle(); // Use maybeSingle instead of single

      // Handle query errors
      if (roleError) {
        console.error("Role check error:", roleError);
        
        // If it's a 406 or PGRST116 error, try alternative approach
        if (roleError.code === "PGRST116" || roleError.message.includes("406")) {
          console.log("Trying alternative admin check...");
          
          // Alternative: Get all roles for user and check
          const { data: allRoles, error: allRolesError } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id);

          if (allRolesError) {
            console.error("Alternative role check error:", allRolesError);
            toast({
              title: "Access Denied",
              description: "Unable to verify admin access.",
              variant: "destructive",
            });
            navigate("/");
            return;
          }

          const hasAdminRole = allRoles?.some(r => r.role === "admin");
          
          if (!hasAdminRole) {
            toast({
              title: "Access Denied",
              description: "You don't have admin privileges.",
              variant: "destructive",
            });
            navigate("/");
            return;
          }

          setIsAdmin(true);
          loadAllData();
          return;
        }

        toast({
          title: "Access Check Failed",
          description: "Unable to verify admin access.",
          variant: "destructive",
        });
        navigate("/");
        return;
      }

      // Check if user has admin role
      if (!roleData) {
        toast({
          title: "Access Denied",
          description: "You don't have admin privileges.",
          variant: "destructive",
        });
        navigate("/");
        return;
      }

      setIsAdmin(true);
      loadAllData();
    } catch (error: any) {
      console.error("Error checking admin access:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to verify admin access.",
        variant: "destructive",
      });
      navigate("/");
    }
  };

  const loadAllData = async () => {
    await Promise.all([
      loadStats(),
      loadOrders(),
      loadProjects(),
    ]);
    setLoading(false);
  };

  const loadStats = async () => {
    try {
      const [productsRes, ordersRes, projectsRes, pendingOrdersRes, completedProjectsRes] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("total_amount_cents, created_at"),
        supabase.from("service_projects").select("id, status", { count: "exact" }),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("service_projects").select("id", { count: "exact", head: true }).eq("status", "completed"),
      ]);

      const totalRevenue = ordersRes.data?.reduce((sum, order) => sum + (order.total_amount_cents || 0), 0) || 0;
      
      // Calculate monthly revenue (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const monthlyRevenue = ordersRes.data
        ?.filter(order => new Date(order.created_at) >= thirtyDaysAgo)
        .reduce((sum, order) => sum + (order.total_amount_cents || 0), 0) || 0;

      const activeProjects = projectsRes.data?.filter(p => 
        ["requested", "in_progress", "awaiting_approval"].includes(p.status)
      ).length || 0;

      setStats({
        totalProducts: productsRes.count || 0,
        totalOrders: ordersRes.count || 0,
        totalRevenue: totalRevenue / 100,
        activeProjects,
        pendingOrders: pendingOrdersRes.count || 0,
        completedProjects: completedProjectsRes.count || 0,
        monthlyRevenue: monthlyRevenue / 100,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          profiles:user_id(email, full_name)
        `)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error("Error loading orders:", error);
    }
  };

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from("service_projects")
        .select(`
          *,
          service:service_id(name),
          profiles:user_id(email, full_name)
        `)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error("Error loading projects:", error);
    }
  };

  const updateProjectStatus = async (projectId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("service_projects")
        .update({ status: newStatus })
        .eq("id", projectId);

      if (error) throw error;
      
      await loadProjects();
      await loadStats();
      
      toast({
        title: "Success",
        description: "Project status updated successfully.",
      });
    } catch (error) {
      console.error("Error updating project status:", error);
      toast({
        title: "Error",
        description: "Failed to update project status.",
        variant: "destructive",
      });
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (error) throw error;
      
      await loadOrders();
      await loadStats();
      
      toast({
        title: "Success",
        description: "Order status updated successfully.",
      });
    } catch (error) {
      console.error("Error updating order status:", error);
      toast({
        title: "Error",
        description: "Failed to update order status.",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, any> = {
      pending: { variant: "secondary", icon: Clock, color: "text-yellow-500" },
      processing: { variant: "default", icon: RefreshCw, color: "text-blue-500" },
      completed: { variant: "default", icon: CheckCircle, color: "text-green-500" },
      cancelled: { variant: "destructive", icon: XCircle, color: "text-red-500" },
      requested: { variant: "secondary", icon: AlertCircle, color: "text-orange-500" },
      in_progress: { variant: "default", icon: Activity, color: "text-blue-500" },
      awaiting_approval: { variant: "secondary", icon: Clock, color: "text-yellow-500" },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className={`w-3 h-3 ${config.color}`} />
        {status.replace("_", " ")}
      </Badge>
    );
  };

  const exportData = (type: string) => {
    let data: any[] = [];
    let filename = "";

    if (type === "orders") {
      data = orders.map(order => ({
        ID: order.id,
        Customer: order.profiles?.email || "N/A",
        Amount: `$${((order.total_amount_cents || 0) / 100).toFixed(2)}`,
        Status: order.status,
        Date: new Date(order.created_at).toLocaleDateString(),
      }));
      filename = "orders.csv";
    } else if (type === "projects") {
      data = projects.map(project => ({
        ID: project.id,
        Service: project.service?.name || "N/A",
        Customer: project.profiles?.email || "N/A",
        Status: project.status,
        Budget: `$${((project.budget_cents || 0) / 100).toFixed(2)}`,
        Date: new Date(project.created_at).toLocaleDateString(),
      }));
      filename = "projects.csv";
    }

    if (data.length === 0) return;

    // Convert to CSV
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map(row => Object.values(row).join(","));
    const csv = [headers, ...rows].join("\n");

    // Download
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = orderFilter === "all" || order.status === orderFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredProjects = projects.filter(project => {
    const matchesSearch = 
      project.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.service?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = projectFilter === "all" || project.status === projectFilter;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Access Denied. You don't have permission to view this page.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="py-20">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
          >
            <div>
              <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage your beats store and services</p>
            </div>
            <Button
              onClick={() => loadAllData()}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Data
            </Button>
          </motion.div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>Total Products</CardDescription>
                  <Package className="w-5 h-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-3xl">{stats.totalProducts}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-2">
                    Active listings
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>Total Orders</CardDescription>
                  <ShoppingCart className="w-5 h-5 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-3xl">{stats.totalOrders}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-2">
                    {stats.pendingOrders} pending
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>Total Revenue</CardDescription>
                  <DollarSign className="w-5 h-5 text-green-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-3xl">${stats.totalRevenue.toFixed(2)}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-2">
                    ${stats.monthlyRevenue.toFixed(2)} this month
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>Active Projects</CardDescription>
                  <Briefcase className="w-5 h-5 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-3xl">{stats.activeProjects}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-2">
                    {stats.completedProjects} completed
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="products" className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
              <TabsTrigger value="products">
                <Package className="w-4 h-4 mr-2" />
                Products
              </TabsTrigger>
              <TabsTrigger value="services">
                <Briefcase className="w-4 h-4 mr-2" />
                Services
              </TabsTrigger>
              <TabsTrigger value="orders">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Orders ({stats.totalOrders})
              </TabsTrigger>
              <TabsTrigger value="projects">
                <Activity className="w-4 h-4 mr-2" />
                Projects ({stats.activeProjects})
              </TabsTrigger>
            </TabsList>
            
            {/* Products Tab */}
            <TabsContent value="products" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="text-2xl font-bold mb-4">Manage Products</h2>
                <ProductForm onSuccess={() => setRefreshKey(prev => prev + 1)} />
                <div className="space-y-4 mt-6">
                  <h3 className="text-xl font-semibold">All Products</h3>
                  <ProductsList refresh={refreshKey} />
                </div>
              </motion.div>
            </TabsContent>
            
            {/* Services Tab */}
            <TabsContent value="services" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="text-2xl font-bold mb-4">Manage Services</h2>
                <ServiceForm onSuccess={() => setRefreshKey(prev => prev + 1)} />
                <div className="space-y-4 mt-6">
                  <h3 className="text-xl font-semibold">All Services</h3>
                  <ServicesList refresh={refreshKey} />
                </div>
              </motion.div>
            </TabsContent>
            
            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                  <h2 className="text-2xl font-bold">Order Management</h2>
                  <Button
                    onClick={() => exportData("orders")}
                    variant="outline"
                    className="flex items-center gap-2"
                    disabled={orders.length === 0}
                  >
                    <Download className="w-4 h-4" />
                    Export Orders
                  </Button>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                          <Input
                            placeholder="Search orders by ID or customer email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      <Select value={orderFilter} onValueChange={setOrderFilter}>
                        <SelectTrigger className="w-full md:w-48">
                          <Filter className="w-4 h-4 mr-2" />
                          <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Orders</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Orders Table */}
                <Card>
                  <CardContent className="pt-6">
                    {filteredOrders.length > 0 ? (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Order ID</TableHead>
                              <TableHead>Customer</TableHead>
                              <TableHead>Amount</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredOrders.map((order) => (
                              <TableRow key={order.id}>
                                <TableCell className="font-mono text-xs">
                                  {order.id.slice(0, 8)}...
                                </TableCell>
                                <TableCell>
                                  {order.profiles?.email || "N/A"}
                                </TableCell>
                                <TableCell className="font-semibold">
                                  ${((order.total_amount_cents || 0) / 100).toFixed(2)}
                                </TableCell>
                                <TableCell>
                                  {getStatusBadge(order.status)}
                                </TableCell>
                                <TableCell>
                                  {new Date(order.created_at).toLocaleDateString()}
                                </TableCell>
                                <TableCell>
                                  <Select
                                    value={order.status}
                                    onValueChange={(value) => updateOrderStatus(order.id, value)}
                                  >
                                    <SelectTrigger className="w-32">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">Pending</SelectItem>
                                      <SelectItem value="processing">Processing</SelectItem>
                                      <SelectItem value="completed">Completed</SelectItem>
                                      <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No orders found</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
            
            {/* Projects Tab */}
            <TabsContent value="projects" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                  <h2 className="text-2xl font-bold">Service Projects</h2>
                  <Button
                    onClick={() => exportData("projects")}
                    variant="outline"
                    className="flex items-center gap-2"
                    disabled={projects.length === 0}
                  >
                    <Download className="w-4 h-4" />
                    Export Projects
                  </Button>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                          <Input
                            placeholder="Search projects..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      <Select value={projectFilter} onValueChange={setProjectFilter}>
                        <SelectTrigger className="w-full md:w-48">
                          <Filter className="w-4 h-4 mr-2" />
                          <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Projects</SelectItem>
                          <SelectItem value="requested">Requested</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="awaiting_approval">Awaiting Approval</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Projects Table */}
                <Card>
                  <CardContent className="pt-6">
                    {filteredProjects.length > 0 ? (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Project ID</TableHead>
                              <TableHead>Service</TableHead>
                              <TableHead>Customer</TableHead>
                              <TableHead>Budget</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Created</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredProjects.map((project) => (
                              <TableRow key={project.id}>
                                <TableCell className="font-mono text-xs">
                                  {project.id.slice(0, 8)}...
                                </TableCell>
                                <TableCell className="font-medium">
                                  {project.service?.name || "N/A"}
                                </TableCell>
                                <TableCell>
                                  {project.profiles?.email || "N/A"}
                                </TableCell>
                                <TableCell className="font-semibold">
                                  ${((project.budget_cents || 0) / 100).toFixed(2)}
                                </TableCell>
                                <TableCell>
                                  {getStatusBadge(project.status)}
                                </TableCell>
                                <TableCell>
                                  {new Date(project.created_at).toLocaleDateString()}
                                </TableCell>
                                <TableCell>
                                  <Select
                                    value={project.status}
                                    onValueChange={(value) => updateProjectStatus(project.id, value)}
                                  >
                                    <SelectTrigger className="w-40">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="requested">Requested</SelectItem>
                                      <SelectItem value="in_progress">In Progress</SelectItem>
                                      <SelectItem value="awaiting_approval">Awaiting Approval</SelectItem>
                                      <SelectItem value="completed">Completed</SelectItem>
                                      <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No projects found</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
};

export default Admin;