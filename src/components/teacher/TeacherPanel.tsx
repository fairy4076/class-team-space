import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  GraduationCap, 
  Users, 
  FileText, 
  MessageSquare, 
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Send
} from "lucide-react";

const TeacherPanel = () => {
  const [feedback, setFeedback] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("all");
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    content: "",
    targetTeam: "all"
  });

  // Mock data - this would come from Supabase
  const classData = {
    teams: Array.from({ length: 9 }, (_, i) => ({
      id: i + 1,
      name: `Team ${i + 1}`,
      memberCount: Math.floor(Math.random() * 4) + 2,
      submissionCount: Math.floor(Math.random() * 5) + 1,
      pendingReviews: Math.floor(Math.random() * 3)
    })),
    submissions: [
      {
        id: 1,
        title: "Essay Draft 1",
        team: "Team 3",
        student: "Alice Johnson",
        fileName: "essay-draft-1.pdf",
        uploadedAt: "2024-01-15",
        status: "pending",
        feedback: null
      },
      {
        id: 2,
        title: "Research Notes",
        team: "Team 1",
        student: "Bob Smith",
        fileName: "research-notes.docx",
        uploadedAt: "2024-01-14",
        status: "reviewed",
        feedback: "Good research foundation. Consider expanding on the methodology section."
      },
      {
        id: 3,
        title: "Group Project Plan",
        team: "Team 5",
        student: "Carol Williams",
        fileName: "project-plan.pdf",
        uploadedAt: "2024-01-13",
        status: "pending",
        feedback: null
      }
    ],
    announcements: [
      {
        id: 1,
        title: "Week 3 Assignment Due",
        content: "Don't forget that your research papers are due this Friday at 11:59 PM.",
        targetTeam: "all",
        publishedAt: "2024-01-14"
      }
    ]
  };

  const handleFeedbackSubmit = (submissionId: number) => {
    if (feedback.trim()) {
      // TODO: Implement feedback submission with Supabase
      console.log(`Feedback for submission ${submissionId}:`, feedback);
      setFeedback("");
    }
  };

  const handleMarkReviewed = (submissionId: number) => {
    // TODO: Implement status update with Supabase
    console.log(`Marking submission ${submissionId} as reviewed`);
  };

  const handleAnnouncementSubmit = () => {
    if (newAnnouncement.title.trim() && newAnnouncement.content.trim()) {
      // TODO: Implement announcement creation with Supabase
      console.log("New announcement:", newAnnouncement);
      setNewAnnouncement({ title: "", content: "", targetTeam: "all" });
    }
  };

  const filteredSubmissions = selectedTeam === "all" 
    ? classData.submissions 
    : classData.submissions.filter(s => s.team === selectedTeam);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Teacher Panel</h1>
            <p className="text-muted-foreground">Manage your English Teams class</p>
          </div>
          <Badge variant="secondary" className="bg-team-primary/10 text-team-primary">
            <GraduationCap className="h-4 w-4 mr-1" />
            9 Teams Active
          </Badge>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="teams">Teams</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Class Statistics */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Teams</CardTitle>
                  <Users className="h-4 w-4 text-team-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-team-primary">{classData.teams.length}</div>
                </CardContent>
              </Card>

              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
                  <FileText className="h-4 w-4 text-team-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-team-secondary">{classData.submissions.length}</div>
                </CardContent>
              </Card>

              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                  <Clock className="h-4 w-4 text-team-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-team-warning">
                    {classData.submissions.filter(s => s.status === "pending").length}
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completed</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-team-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-team-secondary">
                    {classData.submissions.filter(s => s.status === "reviewed").length}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Submissions */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-team-primary" />
                  Recent Submissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {classData.submissions.slice(0, 5).map((submission) => (
                    <div key={submission.id} className="flex items-center justify-between p-3 rounded-lg bg-team-surface-soft">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-team-primary/10 flex items-center justify-center">
                          <FileText className="h-4 w-4 text-team-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{submission.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {submission.team} • {submission.student}
                          </p>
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
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-6">
            {/* Filter */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle>Filter Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teams</SelectItem>
                    {classData.teams.map((team) => (
                      <SelectItem key={team.id} value={team.name}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Submissions List */}
            <div className="space-y-4">
              {filteredSubmissions.map((submission) => (
                <Card key={submission.id} className="shadow-soft">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{submission.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {submission.team} • {submission.student} • {submission.uploadedAt}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            File: {submission.fileName}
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

                      {submission.status === "pending" && (
                        <div className="border-t pt-4 space-y-3">
                          <Label htmlFor={`feedback-${submission.id}`}>Add Feedback</Label>
                          <Textarea
                            id={`feedback-${submission.id}`}
                            placeholder="Provide feedback for this submission..."
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            className="min-h-[80px]"
                          />
                          <div className="flex gap-2">
                            <Button 
                              onClick={() => handleFeedbackSubmit(submission.id)}
                              className="bg-team-primary hover:bg-team-primary/90"
                              disabled={!feedback.trim()}
                            >
                              <Edit3 className="h-4 w-4 mr-1" />
                              Submit Feedback
                            </Button>
                            <Button 
                              variant="outline"
                              onClick={() => handleMarkReviewed(submission.id)}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Mark as Reviewed
                            </Button>
                          </div>
                        </div>
                      )}

                      {submission.feedback && (
                        <div className="bg-team-surface-soft p-3 rounded-lg">
                          <p className="text-sm font-medium text-team-secondary">Your Feedback:</p>
                          <p className="text-sm text-muted-foreground mt-1">{submission.feedback}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="teams" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {classData.teams.map((team) => (
                <Card key={team.id} className="shadow-soft hover:shadow-medium transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-team-primary">{team.name}</span>
                      <Badge variant="outline" className="border-team-primary/20 text-team-primary">
                        {team.memberCount} members
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="p-3 rounded-lg bg-team-surface-soft">
                        <p className="text-2xl font-bold text-team-secondary">{team.submissionCount}</p>
                        <p className="text-xs text-muted-foreground">Submissions</p>
                      </div>
                      <div className="p-3 rounded-lg bg-team-surface-soft">
                        <p className="text-2xl font-bold text-team-warning">{team.pendingReviews}</p>
                        <p className="text-xs text-muted-foreground">Pending</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full border-team-primary/20 text-team-primary hover:bg-team-primary/5"
                    >
                      View Team Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="announcements" className="space-y-6">
            {/* Create Announcement */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-team-primary" />
                  Create Announcement
                </CardTitle>
                <CardDescription>
                  Share important updates with your students
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="announcement-title">Title</Label>
                  <Input
                    id="announcement-title"
                    placeholder="Enter announcement title"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="target-team">Target Audience</Label>
                  <Select 
                    value={newAnnouncement.targetTeam} 
                    onValueChange={(value) => setNewAnnouncement(prev => ({ ...prev, targetTeam: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select target" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Teams</SelectItem>
                      {classData.teams.map((team) => (
                        <SelectItem key={team.id} value={team.name}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="announcement-content">Content</Label>
                  <Textarea
                    id="announcement-content"
                    placeholder="Write your announcement here..."
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, content: e.target.value }))}
                    className="min-h-[120px]"
                  />
                </div>

                <Button 
                  onClick={handleAnnouncementSubmit}
                  className="bg-team-primary hover:bg-team-primary/90"
                  disabled={!newAnnouncement.title.trim() || !newAnnouncement.content.trim()}
                >
                  <Send className="h-4 w-4 mr-1" />
                  Publish Announcement
                </Button>
              </CardContent>
            </Card>

            {/* Existing Announcements */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle>Recent Announcements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {classData.announcements.map((announcement) => (
                    <div key={announcement.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{announcement.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          {announcement.targetTeam}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{announcement.content}</p>
                      <p className="text-xs text-muted-foreground">
                        Published on {announcement.publishedAt}
                      </p>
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

export default TeacherPanel;
