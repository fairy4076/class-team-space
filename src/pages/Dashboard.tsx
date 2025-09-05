import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, FileText, MessageSquare, Upload, Download } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Profile {
  id: string;
  full_name: string;
  is_team_representative: boolean;
}

interface Post {
  id: string;
  content: string;
  created_at: string;
  author: Profile;
}

interface Submission {
  id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  status: string;
  teacher_feedback: string | null;
  created_at: string;
  user: Profile;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [newPost, setNewPost] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [teammates, setTeammates] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchTeamData();
    }
  }, [user]);

  const fetchTeamData = async () => {
    try {
      // Fetch user's team info first
      const { data: profile } = await (supabase as any)
        .from('profiles')
        .select('team_id')
        .eq('id', user?.id)
        .single();

      if (!profile?.team_id) return;

      // Fetch teammates
      const { data: teammatesData } = await (supabase as any)
        .from('profiles')
        .select('id, full_name, is_team_representative')
        .eq('team_id', profile?.team_id);

      if (teammatesData) setTeammates(teammatesData);

      // Fetch team posts
      const { data: postsData } = await (supabase as any)
        .from('posts')
        .select(`
          id, content, created_at,
          author:profiles(id, full_name, is_team_representative)
        `)
        .eq('team_id', profile?.team_id)
        .order('created_at', { ascending: false });

      if (postsData) setPosts(postsData as any);

      // Fetch team submissions
      const { data: submissionsData } = await (supabase as any)
        .from('submissions')
        .select(`
          id, file_name, file_path, file_type, file_size, status, teacher_feedback, created_at,
          user:profiles(id, full_name, is_team_representative)
        `)
        .eq('team_id', profile?.team_id)
        .order('created_at', { ascending: false });

      if (submissionsData) setSubmissions(submissionsData as any);
    } catch (error) {
      toast.error("Failed to load team data");
    } finally {
      setLoading(false);
    }
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim() || !user) return;

    try {
      // Get user's team_id
      const { data: profile } = await (supabase as any)
        .from('profiles')
        .select('team_id')
        .eq('id', user.id)
        .single();

      if (!profile?.team_id) {
        toast.error("You must be assigned to a team to post");
        return;
      }

      const { error } = await (supabase as any)
        .from('posts')
        .insert({
          content: newPost,
          author_id: user.id,
          team_id: profile.team_id
        });

      if (error) {
        toast.error("Failed to create post");
      } else {
        setNewPost("");
        fetchTeamData(); // Refresh posts
        toast.success("Post created successfully!");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!user) return;

    try {
      // Get user's team_id
      const { data: profile } = await supabase
        .from('profiles')
        .select('team_id')
        .eq('id', user.id)
        .single();

      if (!profile?.team_id) {
        toast.error("You must be assigned to a team to upload files");
        return;
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('Submissions')
        .upload(fileName, file);

      if (uploadError) {
        toast.error("Failed to upload file");
        return;
      }

      // Create submission record
      const { error: dbError } = await supabase
        .from('submissions')
        .insert({
          user_id: user.id,
          team_id: profile.team_id,
          file_name: file.name,
          file_path: fileName,
          file_type: file.type,
          file_size: file.size
        });

      if (dbError) {
        toast.error("Failed to save submission");
      } else {
        fetchTeamData(); // Refresh submissions
        toast.success("File uploaded successfully!");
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
          Team Dashboard
        </h1>
        <p className="text-muted-foreground">Collaborate with your team members</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="discussions">Discussions</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{teammates.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Submissions</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{submissions.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Posts</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{posts.length}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="discussions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create New Post</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePostSubmit} className="space-y-4">
                <Textarea
                  placeholder="Share something with your team..."
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="min-h-[100px]"
                />
                <Button type="submit" disabled={!newPost.trim()}>
                  Post
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium">{post.author.full_name}</span>
                        {post.author.is_team_representative && (
                          <span className="text-xs bg-team-primary text-white px-2 py-1 rounded">
                            Rep
                          </span>
                        )}
                        <span className="text-sm text-muted-foreground">
                          {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm">{post.content}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="submissions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload New File</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
              />
            </CardContent>
          </Card>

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
                          By {submission.user.full_name} • {new Date(submission.created_at).toLocaleDateString()}
                        </p>
                        <span className={`text-xs px-2 py-1 rounded ${
                          submission.status === 'reviewed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {submission.status}
                        </span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  {submission.teacher_feedback && (
                    <div className="mt-4 p-3 bg-muted rounded">
                      <p className="text-sm"><strong>Teacher Feedback:</strong></p>
                      <p className="text-sm">{submission.teacher_feedback}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teammates.map((member) => (
              <Card key={member.id}>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-white text-xl font-bold">
                        {member.full_name?.charAt(0) || '?'}
                      </span>
                    </div>
                    <h3 className="font-medium">{member.full_name || 'Unknown'}</h3>
                    {member.is_team_representative && (
                      <span className="text-xs bg-team-primary text-white px-2 py-1 rounded mt-2 inline-block">
                        Team Representative
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;