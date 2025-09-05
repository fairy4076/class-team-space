import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Users, FileText, MessageSquare, Plus, Edit, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Team {
  id: string;
  name: string;
  description: string | null;
  member_count: number;
}

interface Submission {
  id: string;
  file_name: string;
  file_path: string;
  status: string;
  teacher_feedback: string | null;
  created_at: string;
  user: { full_name: string };
  team: { name: string };
}

const TeacherPanel = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [newTeam, setNewTeam] = useState({ name: "", description: "" });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: "", content: "", teamId: "" });
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const fetchTeacherData = async () => {
    try {
      // Fetch teams with member counts
      const { data: teamsData } = await supabase
        .from('teams')
        .select(`
          id, name, description,
          profiles(count)
        `)
        .order('name');

      if (teamsData) {
        const teamsWithCounts = teamsData.map(team => ({
          id: team.id,
          name: team.name,
          description: team.description,
          member_count: (team.profiles as any)?.length || 0
        }));
        setTeams(teamsWithCounts);
      }

      // Fetch all submissions
      const { data: submissionsData } = await supabase
        .from('submissions')
        .select(`
          id, file_name, file_path, status, teacher_feedback, created_at,
          user:profiles(full_name),
          team:teams(name)
        `)
        .order('created_at', { ascending: false });

      if (submissionsData) setSubmissions(submissionsData as any);
    } catch (error) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeam.name.trim()) return;

    try {
      const { error } = await supabase
        .from('teams')
        .insert({
          name: newTeam.name,
          description: newTeam.description,
          created_by: user?.id
        });

      if (error) {
        toast.error("Failed to create team");
      } else {
        setNewTeam({ name: "", description: "" });
        fetchTeacherData();
        toast.success("Team created successfully!");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm("Are you sure you want to delete this team?")) return;

    try {
      const { error } = await supabase
        .from('teams')
        .delete()
        .eq('id', teamId);

      if (error) {
        toast.error("Failed to delete team");
      } else {
        fetchTeacherData();
        toast.success("Team deleted successfully!");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleSubmitFeedback = async () => {
    if (!selectedSubmission || !feedback.trim()) return;

    try {
      const { error } = await supabase
        .from('submissions')
        .update({
          teacher_feedback: feedback,
          status: 'reviewed',
          reviewed_at: new Date().toISOString()
        })
        .eq('id', selectedSubmission.id);

      if (error) {
        toast.error("Failed to submit feedback");
      } else {
        setSelectedSubmission(null);
        setFeedback("");
        fetchTeacherData();
        toast.success("Feedback submitted successfully!");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.title.trim() || !newAnnouncement.content.trim()) return;

    try {
      const { error } = await supabase
        .from('announcements')
        .insert({
          title: newAnnouncement.title,
          content: newAnnouncement.content,
          author_id: user?.id,
          team_id: newAnnouncement.teamId || null
        });

      if (error) {
        toast.error("Failed to create announcement");
      } else {
        setNewAnnouncement({ title: "", content: "", teamId: "" });
        toast.success("Announcement created successfully!");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Teacher Panel
        </h1>
        <p className="text-muted-foreground">Manage teams, review submissions, and create announcements</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Teams</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{teams.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{submissions.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {submissions.filter(s => s.status === 'submitted').length}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="teams" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create New Team</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateTeam} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="teamName">Team Name</Label>
                    <Input
                      id="teamName"
                      placeholder="Enter team name"
                      value={newTeam.name}
                      onChange={(e) => setNewTeam(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="teamDesc">Description (optional)</Label>
                    <Input
                      id="teamDesc"
                      placeholder="Enter team description"
                      value={newTeam.description}
                      onChange={(e) => setNewTeam(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
                <Button type="submit">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Team
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map((team) => (
              <Card key={team.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium">{team.name}</h3>
                      {team.description && (
                        <p className="text-sm text-muted-foreground mt-1">{team.description}</p>
                      )}
                      <p className="text-sm text-muted-foreground mt-2">
                        {team.member_count} members
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteTeam(team.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="submissions" className="space-y-6">
          <div className="space-y-4">
            {submissions.map((submission) => (
              <Card key={submission.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{submission.file_name}</p>
                        <p className="text-sm text-muted-foreground">
                          By {submission.user.full_name} • {submission.team.name} • {new Date(submission.created_at).toLocaleDateString()}
                        </p>
                        <span className={`text-xs px-2 py-1 rounded ${
                          submission.status === 'reviewed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {submission.status}
                        </span>
                      </div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedSubmission(submission);
                            setFeedback(submission.teacher_feedback || "");
                          }}
                        >
                          {submission.status === 'reviewed' ? 'Edit Feedback' : 'Review'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Review Submission</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>File: {selectedSubmission?.file_name}</Label>
                          </div>
                          <div>
                            <Label htmlFor="feedback">Feedback</Label>
                            <Textarea
                              id="feedback"
                              placeholder="Provide feedback for this submission..."
                              value={feedback}
                              onChange={(e) => setFeedback(e.target.value)}
                              className="min-h-[100px]"
                            />
                          </div>
                          <Button onClick={handleSubmitFeedback} disabled={!feedback.trim()}>
                            Submit Feedback
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                  {submission.teacher_feedback && (
                    <div className="mt-4 p-3 bg-muted rounded">
                      <p className="text-sm"><strong>Your Feedback:</strong></p>
                      <p className="text-sm">{submission.teacher_feedback}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="announcements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Announcement</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Announcement title"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    placeholder="Announcement content"
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, content: e.target.value }))}
                    className="min-h-[100px]"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="team">Target Team (optional)</Label>
                  <Select onValueChange={(value) => setNewAnnouncement(prev => ({ ...prev, teamId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select team (leave empty for global)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Global Announcement</SelectItem>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Announcement
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TeacherPanel;