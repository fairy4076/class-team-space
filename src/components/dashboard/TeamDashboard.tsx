import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Upload, 
  Users, 
  FileText, 
  MessageSquare, 
  Calendar,
  Download,
  CheckCircle2,
  Clock
} from "lucide-react";

const TeamDashboard = () => {
  const [newPost, setNewPost] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Mock data - this would come from Supabase
  const teamData = {
    name: "Team 3",
    members: [
      { id: 1, name: "Alice Johnson", avatar: "", initials: "AJ", role: "student" },
      { id: 2, name: "Bob Smith", avatar: "", initials: "BS", role: "student" },
      { id: 3, name: "Carol Williams", avatar: "", initials: "CW", role: "student" },
    ],
    submissions: [
      {
        id: 1,
        title: "Essay Draft 1",
        type: "document",
        fileName: "essay-draft-1.pdf",
        uploadedBy: "Alice Johnson",
        uploadedAt: "2024-01-15",
        status: "reviewed",
        feedback: "Great start! Consider expanding the introduction."
      },
      {
        id: 2,
        title: "Research Notes",
        type: "document",
        fileName: "research-notes.docx",
        uploadedBy: "Bob Smith",
        uploadedAt: "2024-01-14",
        status: "pending",
        feedback: null
      }
    ],
    posts: [
      {
        id: 1,
        author: "Alice Johnson",
        content: "Working on the final draft of our group essay. Let me know if anyone wants to review it!",
        timestamp: "2024-01-15 10:30",
        comments: [
          { author: "Bob Smith", content: "I'd love to take a look!", timestamp: "2024-01-15 11:00" }
        ]
      }
    ]
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      // TODO: Implement file upload with Supabase Storage
      console.log("File selected:", selectedFile.name);
    }
  };

  const handlePostSubmit = () => {
    if (newPost.trim()) {
      // TODO: Implement post creation with Supabase
      console.log("New post:", newPost);
      setNewPost("");
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{teamData.name} Dashboard</h1>
            <p className="text-muted-foreground">Collaborate with your team members</p>
          </div>
          <Badge variant="secondary" className="bg-team-primary/10 text-team-primary">
            {teamData.members.length} members
          </Badge>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="discussions">Discussions</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Quick Stats */}
              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
                  <FileText className="h-4 w-4 text-team-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-team-primary">{teamData.submissions.length}</div>
                </CardContent>
              </Card>

              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Team Posts</CardTitle>
                  <MessageSquare className="h-4 w-4 text-team-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-team-secondary">{teamData.posts.length}</div>
                </CardContent>
              </Card>

              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Reviewed</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-team-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-team-secondary">
                    {teamData.submissions.filter(s => s.status === "reviewed").length}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-team-primary" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {teamData.submissions.slice(0, 3).map((submission) => (
                  <div key={submission.id} className="flex items-center justify-between p-3 rounded-lg bg-team-surface-soft">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-team-primary/10 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-team-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{submission.title}</p>
                        <p className="text-xs text-muted-foreground">by {submission.uploadedBy}</p>
                      </div>
                    </div>
                    <Badge variant={submission.status === "reviewed" ? "default" : "secondary"}>
                      {submission.status === "reviewed" ? (
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                      ) : (
                        <Clock className="h-3 w-3 mr-1" />
                      )}
                      {submission.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-6">
            {/* Upload Form */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-team-primary" />
                  Upload New Submission
                </CardTitle>
                <CardDescription>
                  Upload documents (.pdf, .docx, .doc) or images (.png, .jpg, .jpeg) up to 10MB
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="file">Choose File</Label>
                  <Input
                    id="file"
                    type="file"
                    accept=".pdf,.docx,.doc,.png,.jpg,.jpeg"
                    onChange={handleFileUpload}
                    className="border-dashed"
                  />
                </div>
                {file && (
                  <div className="p-3 bg-team-surface-soft rounded-lg">
                    <p className="text-sm font-medium">Selected: {file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}
                <Button className="bg-team-primary hover:bg-team-primary/90" disabled={!file}>
                  Upload File
                </Button>
              </CardContent>
            </Card>

            {/* Submissions List */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle>Your Team's Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {teamData.submissions.map((submission) => (
                    <div key={submission.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{submission.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            Uploaded by {submission.uploadedBy} on {submission.uploadedAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={submission.status === "reviewed" ? "default" : "secondary"}>
                            {submission.status}
                          </Badge>
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                      {submission.feedback && (
                        <div className="bg-team-surface-soft p-3 rounded-lg">
                          <p className="text-sm font-medium text-team-secondary">Teacher Feedback:</p>
                          <p className="text-sm text-muted-foreground mt-1">{submission.feedback}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="discussions" className="space-y-6">
            {/* New Post */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-team-primary" />
                  Share with Your Team
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="What's on your mind? Share updates, ask questions, or discuss your work..."
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="min-h-[100px]"
                />
                <Button 
                  onClick={handlePostSubmit}
                  className="bg-team-primary hover:bg-team-primary/90"
                  disabled={!newPost.trim()}
                >
                  Post Message
                </Button>
              </CardContent>
            </Card>

            {/* Posts */}
            <div className="space-y-4">
              {teamData.posts.map((post) => (
                <Card key={post.id} className="shadow-soft">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-team-primary/10 text-team-primary text-xs">
                            {post.author.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{post.author}</p>
                            <p className="text-xs text-muted-foreground">{post.timestamp}</p>
                          </div>
                          <p className="text-sm mt-1">{post.content}</p>
                        </div>
                      </div>
                      {post.comments.length > 0 && (
                        <div className="ml-11 space-y-2">
                          {post.comments.map((comment, idx) => (
                            <div key={idx} className="bg-team-surface-soft p-3 rounded-lg">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-medium text-xs">{comment.author}</p>
                                <p className="text-xs text-muted-foreground">{comment.timestamp}</p>
                              </div>
                              <p className="text-sm">{comment.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="members" className="space-y-6">
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-team-primary" />
                  Team Members
                </CardTitle>
                <CardDescription>
                  Your {teamData.name} has {teamData.members.length} active members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {teamData.members.map((member) => (
                    <div key={member.id} className="flex items-center gap-4 p-4 rounded-lg bg-team-surface-soft">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback className="bg-team-primary/10 text-team-primary">
                          {member.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted-foreground capitalize">{member.role}</p>
                      </div>
                      <Badge variant="outline" className="border-team-primary/20 text-team-primary">
                        Active
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TeamDashboard;