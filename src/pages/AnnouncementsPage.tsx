import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Announcement {
  id: string;
  title: string;
  content: string;
  created_at: string;
  author: { full_name: string };
  team: { name: string } | null;
}

const AnnouncementsPage = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchAnnouncements();
    }
  }, [user]);

  const fetchAnnouncements = async () => {
    try {
      // Get user's team_id first
      const { data: profile } = await supabase
        .from('profiles')
        .select('team_id')
        .eq('id', user?.id)
        .single();

      // Fetch announcements (global + team-specific)
      let query = supabase
        .from('announcements')
        .select(`
          id, title, content, created_at,
          author:profiles(full_name),
          team:teams(name)
        `)
        .order('created_at', { ascending: false });

      // Filter for global announcements OR announcements for user's team
      if (profile?.team_id) {
        query = query.or(`team_id.is.null,team_id.eq.${profile.team_id}`);
      } else {
        // If user has no team, only show global announcements
        query = query.is('team_id', null);
      }

      const { data, error } = await query;

      if (error) {
        toast.error("Failed to load announcements");
      } else if (data) {
        setAnnouncements(data as any);
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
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
          Announcements
        </h1>
        <p className="text-muted-foreground">Stay updated with class and team news</p>
      </div>

      <div className="space-y-6">
        {announcements.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <Megaphone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No announcements yet</p>
            </CardContent>
          </Card>
        ) : (
          announcements.map((announcement) => (
            <Card key={announcement.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{announcement.title}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-sm text-muted-foreground">
                        By {announcement.author.full_name}
                      </span>
                      <span className="text-sm text-muted-foreground">•</span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(announcement.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {announcement.team ? (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {announcement.team.name}
                      </Badge>
                    ) : (
                      <Badge className="flex items-center gap-1">
                        <Megaphone className="h-3 w-3" />
                        Global
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {announcement.content}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default AnnouncementsPage;