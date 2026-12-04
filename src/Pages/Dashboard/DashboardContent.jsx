import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../Components/ui/card";
import { Button } from "../../Components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../Components/ui/table";
import { Badge } from "../../Components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../Components/ui/dialog";
import { Input } from "../../Components/ui/input";
import { Plus, Edit2, Trash2, Eye } from "lucide-react";

const DashboardContent = () => {
  const [content, setContent] = useState([
    {
      id: 1,
      title: "New Blood Drive at City Hospital",
      type: "News",
      author: "Ahmed Hassan",
      date: "2024-05-15",
      status: "Published",
    },
    {
      id: 2,
      title: "Success Story: Lives Saved Through Donations",
      type: "Story",
      author: "Fatima Khan",
      date: "2024-05-10",
      status: "Published",
    },
    {
      id: 3,
      title: "Healthcare Tips for Summer",
      type: "Blog",
      author: "Mohammed Ali",
      date: "2024-05-08",
      status: "Draft",
    },
    {
      id: 4,
      title: "Community Event: Free Health Camp",
      type: "Event",
      author: "Zainab Ahmed",
      date: "2024-05-05",
      status: "Published",
    },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState("News");
  const [formSummary, setFormSummary] = useState("");

  const handleDelete = (id) => {
    setContent(content.filter((item) => item.id !== id));
  };

  const handleOpenCreate = () => {
    setSelectedContent(null);
    setFormTitle("");
    setFormType("News");
    setFormSummary("");
    setIsDialogOpen(true);
  };

  const handleEdit = (item) => {
    setSelectedContent(item);
    setFormTitle(item.title || "");
    setFormType(item.type || "News");
    setFormSummary(item.summary || "");
    setIsDialogOpen(true);
  };

  const handleSaveContent = () => {
    if (!formTitle.trim()) return;
    if (selectedContent) {
      setContent((prev) =>
        prev.map((item) =>
          item.id === selectedContent.id
            ? {
                ...item,
                title: formTitle.trim(),
                type: formType.trim() || "News",
                summary: formSummary.trim(),
              }
            : item,
        ),
      );
    } else {
      setContent((prev) => [
        {
          id: Date.now(),
          title: formTitle.trim(),
          type: formType.trim() || "News",
          author: "Admin",
          date: new Date().toISOString().split("T")[0],
          status: "Draft",
          summary: formSummary.trim(),
        },
        ...prev,
      ]);
    }
    setIsDialogOpen(false);
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "News":
        return "bg-blue-100 text-blue-800";
      case "Story":
        return "bg-purple-100 text-purple-800";
      case "Blog":
        return "bg-green-100 text-green-800";
      case "Event":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Local Preview Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
        Preview Mode: Changes made here are stored locally in your browser session until connected to a backend content API.
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="animate-slideUp">
          <h2 className="text-3xl font-bold text-foreground">
            Content Management
          </h2>
          <p className="mt-1 text-muted-foreground">
            Create and manage news, stories, and blog posts
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              Create Content
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedContent ? "Edit Content" : "Create New Content"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Content Title"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />
              <Input
                placeholder="Content Type (News, Story, Blog, Event)"
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
              />
              <textarea
                placeholder="Content description or summary..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                rows="4"
                value={formSummary}
                onChange={(e) => setFormSummary(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleSaveContent}>
                  {selectedContent ? "Update" : "Create"} Content
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="shadow-xs rounded-2xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {content.filter((c) => c.status === "Published").length}
              </div>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Published
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-xs rounded-2xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-amber-500">
                {content.filter((c) => c.status === "Draft").length}
              </div>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Drafts
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-xs rounded-2xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {content.length}
              </div>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Total Content
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-xs rounded-2xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                3
              </div>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Contributors
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Table */}
      <Card className="shadow-xs overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900">
        <CardHeader className="pb-3">
          <CardTitle>Content ({content.length})</CardTitle>
          <CardDescription>
            All published and draft content across the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {content.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.type}</Badge>
                    </TableCell>
                    <TableCell>{item.author}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(item.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "Published" ? "default" : "secondary"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEdit(item)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(item.id)}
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
    </div>
  );
};

export default DashboardContent;
