import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { getLinks, getCategories, addLink, addCategory, deleteLink, deleteCategory, updateLink, updateCategory } from "@/lib/linkflow-storage";
import type { Link as LinkType, Category } from "@/lib/linkflow-storage";
import { DynamicIcon } from "@/components/linkflow/DynamicIcon";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Upload, X, Edit2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const ICON_LIST = ['globe', 'share-2', 'code', 'briefcase', 'wrench', 'folder', 'layout', 'settings', 'plus', 'star', 'heart', 'image', 'mail', 'music', 'video', 'github', 'twitter', 'linkedin'];

export const Route = createFileRoute("/_authenticated/links-admin")({
  head: () => ({ meta: [{ title: "Links Admin — SR Nexus" }, { name: "robots", content: "noindex" }] }),
  component: LinksAdminPage,
});

function LinksAdminPage() {
  const { isAdmin, loading } = useAuth();
  
  const [links, setLinks] = useState<LinkType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // Form States
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkCategory, setLinkCategory] = useState("");
  const [linkIcon, setLinkIcon] = useState("globe");
  const [linkCustomIcon, setLinkCustomIcon] = useState<string | null | undefined>(undefined);

  const [categoryName, setCategoryName] = useState("");
  const [categoryIcon, setCategoryIcon] = useState("folder");
  const [categoryCustomIcon, setCategoryCustomIcon] = useState<string | null | undefined>(undefined);

  const linkFileRef = useRef<HTMLInputElement>(null);
  const catFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    refreshData();
    setIsMounted(true);
  }, []);

  const refreshData = async () => {
    const [fetchedLinks, fetchedCategories] = await Promise.all([
      getLinks(),
      getCategories()
    ]);
    setLinks(fetchedLinks);
    setCategories(fetchedCategories);
    if (fetchedCategories.length > 0 && !linkCategory) {
      setLinkCategory(fetchedCategories[0].id);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'link' | 'category') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (type === 'link') setLinkCustomIcon(base64);
        else setCategoryCustomIcon(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) return <div className="p-8 text-secondary-text">Loading…</div>;
  if (!isAdmin) return <Navigate to="/links" />;
  if (!isMounted) return null;

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTitle || !linkUrl || !linkCategory) return;
    
    if (editingLinkId) {
      await updateLink(editingLinkId, {
        title: linkTitle,
        url: linkUrl,
        categoryId: linkCategory,
        icon: linkIcon,
        customIcon: linkCustomIcon
      });
      setEditingLinkId(null);
    } else {
      await addLink({
        title: linkTitle,
        url: linkUrl,
        categoryId: linkCategory,
        icon: linkIcon,
        customIcon: linkCustomIcon
      });
    }
    
    setLinkTitle("");
    setLinkUrl("");
    setLinkCustomIcon(undefined);
    await refreshData();
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName) return;
    
    if (editingCategoryId) {
      await updateCategory(editingCategoryId, {
        name: categoryName,
        icon: categoryIcon,
        customIcon: categoryCustomIcon
      });
      setEditingCategoryId(null);
    } else {
      await addCategory({
        name: categoryName,
        icon: categoryIcon,
        customIcon: categoryCustomIcon
      });
    }
    
    setCategoryName("");
    setCategoryCustomIcon(undefined);
    await refreshData();
  };

  const startEditLink = (link: LinkType) => {
    setEditingLinkId(link.id);
    setLinkTitle(link.title);
    setLinkUrl(link.url);
    setLinkCategory(link.categoryId);
    if (link.customIcon) {
        setLinkCustomIcon(link.customIcon);
        setLinkIcon("");
    } else {
        setLinkIcon(link.icon || "globe");
        setLinkCustomIcon(undefined);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCategoryName(cat.name);
    if (cat.customIcon) {
        setCategoryCustomIcon(cat.customIcon);
        setCategoryIcon("");
    } else {
        setCategoryIcon(cat.icon || "folder");
        setCategoryCustomIcon(undefined);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditLink = () => {
    setEditingLinkId(null);
    setLinkTitle("");
    setLinkUrl("");
    setLinkCustomIcon(undefined);
    setLinkIcon("globe");
  };

  const cancelEditCategory = () => {
    setEditingCategoryId(null);
    setCategoryName("");
    setCategoryCustomIcon(undefined);
    setCategoryIcon("folder");
  };

  const handleDeleteLink = async (id: string) => {
    if (confirm("Delete this link?")) {
      await deleteLink(id);
      await refreshData();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Delete this category? Links in this category will be orphaned.")) {
      await deleteCategory(id);
      await refreshData();
    }
  };

  return (
    <div className="apple-glass-theme w-full px-4 py-6 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16">
      <div className="w-full space-y-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
              Manage Links &amp; Categories
            </h1>
            <p className="mt-1 text-sm text-secondary-text">
              Organize quick-launch bookmarks, categories, and custom icons.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <Card className="overflow-hidden rounded-2xl border border-border bg-white text-foreground shadow-[var(--shadow-card)]">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border bg-surface/60 pb-4">
              <CardTitle className="font-display text-lg font-bold text-brand-navy">
                {editingLinkId ? "Edit Link" : "Add New Link"}
              </CardTitle>
              {editingLinkId && (
                <Button variant="ghost" size="sm" onClick={cancelEditLink} className="text-secondary-text hover:text-brand-navy">
                  <X className="mr-1 h-4 w-4" /> Cancel
                </Button>
              )}
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleAddLink} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="linkTitle" className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                    Title
                  </Label>
                  <Input
                    id="linkTitle"
                    placeholder="e.g. My Website"
                    value={linkTitle}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLinkTitle(e.target.value)}
                    className="rounded-xl border-border bg-surface text-brand-navy focus-visible:ring-brand-blue"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkUrl" className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                    URL
                  </Label>
                  <Input
                    id="linkUrl"
                    type="url"
                    placeholder="https://..."
                    value={linkUrl}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLinkUrl(e.target.value)}
                    className="font-mono rounded-xl border-border bg-surface text-brand-navy focus-visible:ring-brand-blue"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkCategory" className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                    Category
                  </Label>
                  <select
                    id="linkCategory"
                    value={linkCategory}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setLinkCategory(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                    Icon or Logo
                  </Label>
                  <div className="flex gap-4">
                    <div className="flex-1 space-y-2">
                      <div
                        className="grid max-h-32 grid-cols-5 gap-1.5 overflow-y-auto rounded-xl border border-border bg-surface p-2"
                        style={{ scrollbarWidth: "none" }}
                      >
                        {ICON_LIST.map((icon) => (
                          <button
                            type="button"
                            key={icon}
                            onClick={() => {
                              setLinkIcon(icon);
                              setLinkCustomIcon(undefined);
                            }}
                            className={cn(
                              "flex aspect-square items-center justify-center rounded-lg transition-all",
                              linkIcon === icon && !linkCustomIcon
                                ? "bg-brand-blue text-white shadow-sm"
                                : "text-secondary-text hover:bg-surface-hover hover:text-brand-navy",
                            )}
                          >
                            <DynamicIcon name={icon} className="h-4 w-4" />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="h-24 w-px bg-border" />
                    <div className="flex flex-1 flex-col gap-2">
                      <input
                        type="file"
                        ref={linkFileRef}
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, "link")}
                      />
                      <button
                        type="button"
                        onClick={() => linkFileRef.current?.click()}
                        className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border bg-surface text-secondary-text transition-colors hover:border-brand-blue/50 hover:text-brand-blue"
                      >
                        <Upload className="h-5 w-5" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Upload</span>
                      </button>
                      {linkCustomIcon && (
                        <div className="flex items-center gap-2 rounded-lg border border-brand-orange/25 bg-brand-orange/10 px-2 py-1">
                          <img src={linkCustomIcon} alt="" className="h-4 w-4 rounded object-contain" />
                          <span className="text-[10px] font-bold text-brand-orange">READY</span>
                          <button
                            type="button"
                            className="ml-auto"
                            onClick={() => setLinkCustomIcon(editingLinkId ? null : undefined)}
                          >
                            <X className="h-3.5 w-3.5 text-destructive" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-brand-blue font-semibold text-white hover:bg-primary-hover"
                >
                  {editingLinkId ? <Edit2 className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                  {editingLinkId ? "Update Link" : "Add Link"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="overflow-hidden rounded-2xl border border-border bg-white text-foreground shadow-[var(--shadow-card)]">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border bg-surface/60 pb-4">
                <CardTitle className="font-display text-lg font-bold text-brand-navy">
                  {editingCategoryId ? "Edit Category" : "New Category"}
                </CardTitle>
                {editingCategoryId && (
                  <Button variant="ghost" size="sm" onClick={cancelEditCategory} className="text-secondary-text hover:text-brand-navy">
                    <X className="mr-1 h-4 w-4" /> Cancel
                  </Button>
                )}
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleAddCategory} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="categoryName" className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                      Category Name
                    </Label>
                    <Input
                      id="categoryName"
                      placeholder="e.g. Design Tools"
                      value={categoryName}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCategoryName(e.target.value)}
                      className="rounded-xl border-border bg-surface text-brand-navy focus-visible:ring-brand-blue"
                      required
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                      Icon or Logo
                    </Label>
                    <div className="flex gap-4">
                      <div className="flex-1 space-y-2">
                        <div
                          className="grid max-h-32 grid-cols-5 gap-1.5 overflow-y-auto rounded-xl border border-border bg-surface p-2"
                          style={{ scrollbarWidth: "none" }}
                        >
                          {ICON_LIST.map((icon) => (
                            <button
                              type="button"
                              key={icon}
                              onClick={() => {
                                setCategoryIcon(icon);
                                setCategoryCustomIcon(undefined);
                              }}
                              className={cn(
                                "flex aspect-square items-center justify-center rounded-lg transition-all",
                                categoryIcon === icon && !categoryCustomIcon
                                  ? "bg-brand-blue text-white shadow-sm"
                                  : "text-secondary-text hover:bg-surface-hover hover:text-brand-navy",
                              )}
                            >
                              <DynamicIcon name={icon} className="h-4 w-4" />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="h-24 w-px bg-border" />
                      <div className="flex flex-1 flex-col gap-2">
                        <input
                          type="file"
                          ref={catFileRef}
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, "category")}
                        />
                        <button
                          type="button"
                          onClick={() => catFileRef.current?.click()}
                          className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border bg-surface text-secondary-text transition-colors hover:border-brand-blue/50 hover:text-brand-blue"
                        >
                          <Upload className="h-5 w-5" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Upload</span>
                        </button>
                        {categoryCustomIcon && (
                          <div className="flex items-center gap-2 rounded-lg border border-brand-orange/25 bg-brand-orange/10 px-2 py-1">
                            <img src={categoryCustomIcon} alt="" className="h-4 w-4 rounded object-contain" />
                            <span className="text-[10px] font-bold uppercase text-brand-orange">Uploaded</span>
                            <button
                              type="button"
                              className="ml-auto"
                              onClick={() => setCategoryCustomIcon(editingCategoryId ? null : undefined)}
                            >
                              <X className="h-3.5 w-3.5 text-destructive" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="h-11 w-full rounded-xl bg-brand-navy font-semibold text-white hover:bg-brand-navy/90"
                  >
                    {editingCategoryId ? <Edit2 className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                    {editingCategoryId ? "Update Category" : "Create Category"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="overflow-hidden rounded-2xl border border-border bg-white text-foreground shadow-[var(--shadow-card)]">
              <CardHeader className="border-b border-border bg-surface/60 pb-3">
                <CardTitle className="font-display text-lg font-bold text-brand-navy">
                  Existing Categories
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flex max-h-52 flex-col gap-2 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand-blue/20 bg-brand-blue/10 text-brand-blue">
                          {cat.customIcon ? (
                            <img src={cat.customIcon} alt="" className="h-4 w-4 rounded object-contain" />
                          ) : (
                            <DynamicIcon name={cat.icon || "folder"} className="h-4 w-4" />
                          )}
                        </div>
                        <span className="truncate text-sm font-bold text-brand-navy">
                          {cat.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          className="rounded-lg p-2 text-secondary-text transition-colors hover:bg-brand-blue/10 hover:text-brand-blue"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="rounded-lg p-2 text-secondary-text transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="overflow-hidden rounded-2xl border border-border bg-white text-foreground shadow-[var(--shadow-card)]">
          <CardHeader className="border-b border-border bg-surface/60 pb-4">
            <CardTitle className="font-display text-xs font-bold uppercase tracking-widest text-brand-navy">
              Saved Directory
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {links.map((link) => {
                const category = categories.find((c) => c.id === link.categoryId);
                return (
                  <div
                    key={link.id}
                    className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition-all hover:border-brand-blue/40 hover:bg-surface-hover"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-brand-blue">
                        {link.customIcon ? (
                          <img src={link.customIcon} alt="" className="h-6 w-6 rounded object-contain" />
                        ) : (
                          <DynamicIcon name={link.icon || "globe"} className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-display truncate text-sm font-bold text-brand-navy">
                          {link.title}
                        </h4>
                        <div className="mt-0.5 flex items-center gap-2 truncate text-[11px] font-medium text-secondary-text">
                          <span className="font-semibold text-brand-orange">
                            {category ? category.name : "Unknown"}
                          </span>
                          <span className="shrink-0 opacity-50">•</span>
                          <span className="font-mono truncate">{link.url}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditLink(link)}
                        className="rounded-lg p-2 text-secondary-text transition-colors hover:bg-brand-blue/10 hover:text-brand-blue"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLink(link.id)}
                        className="rounded-lg p-2 text-secondary-text transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {links.length === 0 && (
                <p className="col-span-full py-8 text-center text-sm text-secondary-text">
                  No links added yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
