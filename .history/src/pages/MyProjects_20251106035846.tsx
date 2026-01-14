import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2,
  Briefcase,
  Calendar,
  DollarSign,
  FileText,
  Eye,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  RefreshCw,
  Package,
  User,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Type Definitions
interface Service {
  name: string;
  description?: string;
}

interface Project {
  id: string;
  customer_id: string;
  service_id: string;
  provider_id: string;
  status: string;
  requirements_text: string;
  agreed_price_cents: number;
  stripe_payment_intent_id: string;
  created_at: string;
  completed_at?: string;
  services?: Service;
}

type ProjectStatus = 
  | "requested" 
  | "awaiting_payment" 
  | "in_progress" 
  | "awaiting_approval" 
  | "completed" 
  | "canceled" 
  | "disputed";

interface Stats {
  total: number;
  inProgress: number;
  completed: number;
  totalSpent: number;
}

const MyProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    inProgress: 0,
    completed: 0,
    totalSpent: 0,
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  // Effects
  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  useEffect(() => {
    filterProjects();
  }, [projects, searchQuery, selectedStatus]);

  // Authentication
  const checkAuth = async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) throw error;
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to view your projects.",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }
      
      setUser(user);
    } catch (error: any) {
      console.error("Authentication error:", error);
      navigate("/auth");
    }
  };

  // Load Projects
  const loadProjects = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("service_projects")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error details:", error);
        throw error;
      }

      if (!data || data.length === 0) {
        setProjects([]);
        setStats({
          total: 0,
          inProgress: 0,
          completed: 0,
          totalSpent: 0,
        });
        return;
      }

      // Get service details separately
      const serviceIds = [...new Set(data.map(p => p.service_id))];
      const { data: servicesData, error: servicesError } = await supabase
        .from("services")
        .select("id, name, description")
        .in("id", serviceIds);

      if (servicesError) {
        console.error("Services error:", servicesError);
      }

      // Create a map of services
      const servicesMap = new Map(
        servicesData?.map(s => [s.id, s]) || []
      );

      // Combine the data
      const projectsData: Project[] = data.map(project => ({
        id: project.id,
        customer_id: project.customer_id,
        service_id: project.service_id,
        provider_id: project.provider_id,
        status: project.status,
        requirements_text: project.requirements_text || "",
        agreed_price_cents: project.agreed_price_cents || 0,
        stripe_payment_intent_id: project.stripe_payment_intent_id || "",
        created_at: project.created_at,
        completed_at: project.completed_at,
        services: servicesMap.get(project.service_id),
      }));

      setProjects(projectsData);

      // Calculate statistics
      const totalSpent = projectsData.reduce((sum, p) => sum + p.agreed_price_cents, 0);
      const inProgress = projectsData.filter(p => 
        p.status === "in_progress" || p.status === "awaiting_approval"
      ).length;
      const completed = projectsData.filter(p => p.status === "completed").length;

      setStats({
        total: projectsData.length,
        inProgress,
        completed,
        totalSpent: totalSpent / 100,
      });

    } catch (error: any) {
      console.error("Error loading projects:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load your projects.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter Projects
  const filterProjects = () => {
    let result = [...projects];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(project =>
        project.services?.name.toLowerCase().includes(query) ||
        project.requirements_text.toLowerCase().includes(query) ||
        project.id.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (selectedStatus !== "all") {
      result = result.filter(project => project.status === selectedStatus);
    }

    setFilteredProjects(result);
  };

  // Get Status Configuration
  const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; icon: any; label: string; description: string }> = {
      requested: {
        color: "bg-yellow-500",
        icon: Clock,
        label: "Requested",
        description: "Awaiting review from service provider"
      },
      awaiting_payment: {
        color: "bg-orange-500",
        icon: DollarSign,
        label: "Awaiting Payment",
        description: "Payment required to proceed"
      },
      in_progress: {
        color: "bg-blue-500",
        icon: Loader2,
        label: "In Progress",
        description: "Project is being worked on"
      },
      awaiting_approval: {
        color: "bg-purple-500",
        icon: Eye,
        label: "Awaiting Approval",
        description: "Ready for your review"
      },
      completed: {
        color: "bg-green-500",
        icon: CheckCircle,
        label: "Completed",
        description: "Project successfully completed"
      },
      canceled: {
        color: "bg-red-500",
        icon: XCircle,
        label: "Canceled",
        description: "Project has been canceled"
      },
      disputed: {
        color: "bg-red-700",
        icon: AlertCircle,
        label: "Disputed",
        description: "Project is under dispute"
      },
    };
    return configs[status] || configs.requested;
  };

  // Get Progress Percentage
  const getProgressPercentage = (status: string): number => {
    const progressMap: Record<string, number> = {
      requested: 10,
      awaiting_payment: 25,
      in_progress: 50,
      awaiting_approval: 75,
      completed: 100,
      canceled: 0,
      disputed: 50,
    };
    return progressMap[status] || 0;
  };

  // Format Price
  const formatPrice = (cents: number): string => {
    return (cents / 100).toFixed(2);
  };

  // View Project Details
  const handleViewDetails = (project: Project) => {
    setSelectedProject(project);
    setShowDetailsDialog(true);
  };

  // Stats Card Component
  const StatsCard = ({ 
    icon: Icon, 
    label, 
    value, 
    color 
  }: { 
    icon: any; 
    label: string; 
    value: string | number; 
    color: string;
  }) => (
    <Card className="overflow-hidden">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", color)}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Project Card Component
  const ProjectCard = ({ project, index }: { project: Project; index: number }) => {
    const statusConfig = getStatusConfig(project.status);
    const StatusIcon = statusConfig.icon;
    const progress = getProgressPercentage(project.status);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className="overflow-hidden border-primary/20 hover:border-primary/40 transition-all duration-300">
          <CardHeader className="bg-secondary/50">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex-1">
                <CardTitle className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  {project.services?.name || "Service"}
                </CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(project.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    ID: {project.id.slice(0, 8).toUpperCase()}
                  </span>
                </CardDescription>
              </div>
              <Badge className={cn(statusConfig.color, "text-white")}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {statusConfig.label}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-4">
            {/* Progress Bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {statusConfig.description}
              </p>
            </div>

            <Separator />

            {/* Requirements */}
            <div>
              <h4 className="font-semibold text-sm mb-2">Requirements</h4>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {project.requirements_text || "No requirements specified"}
              </p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/30 rounded-lg">
              <div>
                <p className="text-xs text-muted-foreground">Price</p>
                <p className="font-bold text-primary text-lg">
                  ${formatPrice(project.agreed_price_cents)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="font-semibold capitalize">
                  {project.status.replace(/_/g, ' ')}
                </p>
              </div>
              {project.completed_at && (
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground">Completed</p>
                  <p className="font-semibold">
                    {new Date(project.completed_at).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleViewDetails(project)}
              >
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </Button>
              
              <Button
                variant="outline"
                size="sm"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Contact Support
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  // Project Details Dialog
  const ProjectDetailsDialog = () => {
    if (!selectedProject) return null;
    
    const statusConfig = getStatusConfig(selectedProject.status);

    return (
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              {selectedProject.services?.name || "Service Project"}
            </DialogTitle>
            <DialogDescription>
              Project ID: {selectedProject.id}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <Badge className={cn(statusConfig.color, "text-white")}>
                    {statusConfig.label}
                  </Badge>
                  <Progress 
                    value={getProgressPercentage(selectedProject.status)} 
                    className="w-1/2 h-2" 
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {statusConfig.description}
                </p>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">
                  {selectedProject.requirements_text || "No requirements specified"}
                </p>
              </CardContent>
            </Card>

            {/* Project Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service:</span>
                  <span className="font-semibold">{selectedProject.services?.name || "N/A"}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Agreed Price:</span>
                  <span className="font-bold text-primary text-lg">
                    ${formatPrice(selectedProject.agreed_price_cents)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created:</span>
                  <span>{new Date(selectedProject.created_at).toLocaleString()}</span>
                </div>
                {selectedProject.completed_at && (
                  <>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Completed:</span>
                      <span className="text-green-500 font-semibold">
                        {new Date(selectedProject.completed_at).toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Provider ID:</span>
                  <span className="text-xs font-mono">{selectedProject.provider_id.slice(0, 8)}...</span>
                </div>
                {selectedProject.stripe_payment_intent_id && (
                  <>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Payment ID:</span>
                      <span className="text-xs font-mono">
                        {selectedProject.stripe_payment_intent_id.slice(0, 12)}...
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Support Contact */}
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  If you have questions about this project, please contact our support team.
                </p>
                <Button className="w-full">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Contact Support
                </Button>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  // Empty State
  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-16"
    >
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
        <Package className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-2xl font-bold mb-2">No Projects Yet</h3>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto">
        You haven't requested any services yet. Browse our services to get started.
      </p>
      <Button
        size="lg"
        onClick={() => navigate("/services")}
        className="bg-gradient-to-r from-primary to-accent"
      >
        <Briefcase className="mr-2 h-5 w-5" />
        Browse Services
      </Button>
    </motion.div>
  );

  // Loading Skeleton
  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-muted rounded w-1/3 mb-2" />
            <div className="h-4 bg-muted rounded w-1/4" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-16 bg-muted rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Main Render
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">My Service Projects</h1>
                <p className="text-muted-foreground">
                  Track and manage your service requests
                </p>
              </div>
              <Button
                variant="outline"
                onClick={loadProjects}
                disabled={loading}
              >
                <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
                Refresh
              </Button>
            </div>

            {/* Stats */}
            {!loading && projects.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatsCard
                  icon={Package}
                  label="Total Projects"
                  value={stats.total}
                  color="bg-blue-500/10 text-blue-500"
                />
                <StatsCard
                  icon={Loader2}
                  label="In Progress"
                  value={stats.inProgress}
                  color="bg-purple-500/10 text-purple-500"
                />
                <StatsCard
                  icon={CheckCircle}
                  label="Completed"
                  value={stats.completed}
                  color="bg-green-500/10 text-green-500"
                />
                <StatsCard
                  icon={DollarSign}
                  label="Total Spent"
                  value={`$${stats.totalSpent.toFixed(2)}`}
                  color="bg-orange-500/10 text-orange-500"
                />
              </div>
            )}

            {/* Filters */}
            {!loading && projects.length > 0 && (
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <Tabs value={selectedStatus} onValueChange={setSelectedStatus} className="w-full sm:w-auto">
                  <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="in_progress">In Progress</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                    <TabsTrigger value="awaiting_approval">Review</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            )}
          </motion.div>

          {/* Content */}
          {loading ? (
            <LoadingSkeleton />
          ) : filteredProjects.length === 0 ? (
            searchQuery || selectedStatus !== "all" ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Projects Found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your search or filters
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedStatus("all");
                    }}
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <EmptyState />
            )
          ) : (
            <div className="space-y-6">
              {filteredProjects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Project Details Dialog */}
      <ProjectDetailsDialog />
    </div>
  );
};

export default MyProjects;