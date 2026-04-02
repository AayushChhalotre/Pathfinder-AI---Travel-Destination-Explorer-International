import { useState } from "react";
import { useListDestinationPosts, useCreateDestinationPost, SocialPost, SocialPostPlatform } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, Plus, Filter, Instagram, Youtube, Twitter, BookOpen, Music } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const postSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
  platform: z.nativeEnum(SocialPostPlatform),
  creatorName: z.string().min(1, "Creator name is required"),
  creatorHandle: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  thumbnailUrl: z.string().url().optional().or(z.literal("")),
  placeName: z.string().optional(),
});

type PostFormValues = z.infer<typeof postSchema>;

const platformConfig = {
  instagram: { color: "bg-gradient-to-tr from-purple-500 via-pink-500 to-orange-500 text-white", icon: Instagram, label: "Instagram" },
  youtube: { color: "bg-red-600 text-white", icon: Youtube, label: "YouTube" },
  tiktok: { color: "bg-zinc-900 text-cyan-400 border border-cyan-400/20", icon: Music, label: "TikTok" },
  twitter: { color: "bg-black text-white border border-white/20", icon: Twitter, label: "X / Twitter" },
  blog: { color: "bg-muted text-muted-foreground", icon: BookOpen, label: "Blog" },
  other: { color: "bg-secondary text-secondary-foreground", icon: ExternalLink, label: "Other" },
};

export function SocialFeed({ destinationId }: { destinationId: number }) {
  const { data: posts, isLoading, refetch } = useListDestinationPosts(destinationId, {}, { query: { enabled: !!destinationId } });
  const createPost = useCreateDestinationPost();
  const [isOpen, setIsOpen] = useState(false);
  const [activePlatform, setActivePlatform] = useState<string | null>(null);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      url: "",
      platform: "instagram",
      creatorName: "",
      creatorHandle: "",
      title: "",
      description: "",
      thumbnailUrl: "",
      placeName: "",
    },
  });

  const onSubmit = (data: PostFormValues) => {
    createPost.mutate({
      destinationId,
      data: {
        ...data,
        activityTags: [],
        thumbnailUrl: data.thumbnailUrl || undefined,
      }
    }, {
      onSuccess: () => {
        toast.success("Post shared successfully");
        setIsOpen(false);
        form.reset();
        refetch();
      },
      onError: () => {
        toast.error("Failed to share post");
      }
    });
  };

  const filteredPosts = activePlatform 
    ? posts?.filter(p => p.platform === activePlatform)
    : posts;

  if (isLoading) {
    return (
      <section className="space-y-6">
        <h3 className="text-sm uppercase tracking-widest text-primary font-semibold">From the Community</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 rounded-2xl" />)}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-sm uppercase tracking-widest text-primary font-semibold">From the Community</h3>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-full">
              <Plus className="w-4 h-4 mr-2" /> Share a Post
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Share a Community Post</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="platform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Platform</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select platform" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(platformConfig).map(([key, config]) => (
                            <SelectItem key={key} value={key}>
                              <div className="flex items-center gap-2">
                                <config.icon className="w-4 h-4" /> {config.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Post URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="creatorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Creator Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Jane Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="creatorHandle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Handle (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="@janedoe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Hidden gem in the city!" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={createPost.isPending}>
                  {createPost.isPending ? "Sharing..." : "Share Post"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
        <Button
          variant={activePlatform === null ? "default" : "secondary"}
          size="sm"
          className="rounded-full"
          onClick={() => setActivePlatform(null)}
        >
          All
        </Button>
        {Object.entries(platformConfig).map(([key, config]) => (
          <Button
            key={key}
            variant={activePlatform === key ? "default" : "secondary"}
            size="sm"
            className="rounded-full flex items-center gap-2"
            onClick={() => setActivePlatform(key)}
          >
            <config.icon className="w-3 h-3" />
            {config.label}
          </Button>
        ))}
      </div>

      {filteredPosts?.length === 0 ? (
        <div className="text-center py-12 bg-secondary/30 rounded-2xl border border-dashed border-border">
          <p className="text-muted-foreground">No posts yet. Be the first to share!</p>
        </div>
      ) : (
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {filteredPosts?.map((post) => {
            const config = platformConfig[post.platform as keyof typeof platformConfig] || platformConfig.other;
            const Icon = config.icon;
            
            return (
              <div key={post.id} className="break-inside-avoid bg-card rounded-2xl border border-border overflow-hidden group">
                {post.thumbnailUrl && (
                  <div className="w-full aspect-[4/5] bg-muted relative">
                    <img src={post.thumbnailUrl} alt={post.title || "Post thumbnail"} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${config.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">{post.creatorName}</p>
                        {post.creatorHandle && <p className="text-xs text-muted-foreground">{post.creatorHandle}</p>}
                      </div>
                    </div>
                  </div>
                  
                  {post.title && <h4 className="font-serif text-lg leading-tight">{post.title}</h4>}
                  {post.description && <p className="text-sm text-muted-foreground line-clamp-3">{post.description}</p>}
                  
                  {post.activityTags && post.activityTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {post.activityTags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0.5 bg-secondary/50 font-normal">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="pt-2 flex items-center justify-between border-t border-border">
                    <span className="text-xs text-muted-foreground flex items-center">
                      {post.placeName}
                    </span>
                    <a href={post.url} target="_blank" rel="noreferrer" className="inline-flex items-center text-xs font-medium text-primary hover:underline">
                      View Post <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
