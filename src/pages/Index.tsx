import { useState } from "react";
import Landing from "./Landing";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import TeamDashboard from "@/components/dashboard/TeamDashboard";
import TeacherPanel from "@/components/teacher/TeacherPanel";

const Index = () => {
  // Demo navigation state - in a real app this would be handled by React Router and auth
  const [currentPage, setCurrentPage] = useState("landing");
  const [userRole, setUserRole] = useState<"student" | "teacher" | null>(null);

  // Demo component switching - replace with proper routing and auth
  const renderCurrentPage = () => {
    switch (currentPage) {
      case "landing":
        return <Landing />;
      case "login":
        return <LoginForm />;
      case "register":
        return <RegisterForm />;
      case "dashboard":
        return userRole === "teacher" ? <TeacherPanel /> : <TeamDashboard />;
      default:
        return <Landing />;
    }
  };

  return (
    <div>
      {renderCurrentPage()}
      
      {/* Demo Navigation - Remove this in production */}
      <div className="fixed bottom-4 right-4 bg-white shadow-lg rounded-lg p-4 border space-y-2">
        <p className="text-xs font-medium text-gray-600">Demo Navigation</p>
        <div className="flex flex-col gap-1">
          <button 
            onClick={() => setCurrentPage("landing")}
            className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
          >
            Landing
          </button>
          <button 
            onClick={() => setCurrentPage("login")}
            className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200"
          >
            Login
          </button>
          <button 
            onClick={() => setCurrentPage("register")}
            className="text-xs px-2 py-1 bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
          >
            Register
          </button>
          <button 
            onClick={() => {
              setUserRole("student");
              setCurrentPage("dashboard");
            }}
            className="text-xs px-2 py-1 bg-orange-100 text-orange-600 rounded hover:bg-orange-200"
          >
            Student Dashboard
          </button>
          <button 
            onClick={() => {
              setUserRole("teacher");
              setCurrentPage("dashboard");
            }}
            className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
          >
            Teacher Panel
          </button>
        </div>
      </div>
    </div>
  );
};

export default Index;
