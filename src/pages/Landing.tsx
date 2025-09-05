import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, FileText, MessageSquare, GraduationCap, ArrowRight } from "lucide-react";

const Landing = () => {
  const [userType, setUserType] = useState<"student" | "teacher" | null>(null);

  const features = [
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Work together with your teammates on assignments and projects"
    },
    {
      icon: FileText,
      title: "File Sharing",
      description: "Upload and share documents, essays, and research materials"
    },
    {
      icon: MessageSquare,
      title: "Discussions",
      description: "Communicate with your team through posts and comments"
    },
    {
      icon: GraduationCap,
      title: "Teacher Feedback",
      description: "Receive detailed feedback and guidance from your instructor"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-soft">
      {/* Header */}
      <header className="border-b bg-team-surface/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              English Teams
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => console.log("Navigate to login")}>
              Sign In
            </Button>
            <Button className="bg-team-primary hover:bg-team-primary/90" onClick={() => console.log("Navigate to register")}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold">
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              English Teams
            </span>
            <br />
            <span className="text-foreground">Class Hub</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Collaborate with your team, share your work, and receive feedback in one organized space. 
            Perfect for English classes with team-based learning.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Button 
              size="lg" 
              className="bg-team-primary hover:bg-team-primary/90 text-lg px-8 py-6"
              onClick={() => console.log("Navigate to register")}
            >
              Join as Student
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-team-primary text-team-primary hover:bg-team-primary/5 text-lg px-8 py-6"
              onClick={() => console.log("Navigate to teacher register")}
            >
              I'm a Teacher
              <GraduationCap className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Everything you need for team success
          </h2>
          <p className="text-lg text-muted-foreground">
            Streamlined tools designed specifically for English class collaboration
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="shadow-soft hover:shadow-medium transition-shadow">
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-team-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-team-primary" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-team-surface-soft py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              How it works
            </h2>
            <p className="text-lg text-muted-foreground">
              Get started in three simple steps
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto text-white font-bold text-xl">
                1
              </div>
              <h3 className="text-xl font-semibold">Sign Up & Choose Team</h3>
              <p className="text-muted-foreground">
                Create your account and select which of the 9 teams you belong to
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto text-white font-bold text-xl">
                2
              </div>
              <h3 className="text-xl font-semibold">Collaborate & Share</h3>
              <p className="text-muted-foreground">
                Upload your work, discuss with teammates, and track your progress
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto text-white font-bold text-xl">
                3
              </div>
              <h3 className="text-xl font-semibold">Receive Feedback</h3>
              <p className="text-muted-foreground">
                Get detailed feedback from your teacher and improve your work
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <Card className="shadow-strong bg-gradient-primary text-white">
          <CardContent className="py-16">
            <h2 className="text-3xl font-bold mb-4">
              Ready to start collaborating?
            </h2>
            <p className="text-xl mb-8 text-white/90">
              Join your English team today and experience seamless collaboration
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              className="bg-white text-team-primary hover:bg-white/90 text-lg px-8 py-6"
              onClick={() => console.log("Navigate to register")}
            >
              Get Started Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-team-surface/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-gradient-primary rounded flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold bg-gradient-primary bg-clip-text text-transparent">
              English Teams
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Empowering collaborative learning in English education
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;