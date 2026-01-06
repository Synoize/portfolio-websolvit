import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Save, Trash2, Plus, Upload, X } from 'lucide-react';
import type { Portfolio, Service, Client, GalleryImage } from '@/types/portfolio';

const generateSlug = (name: string) => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

export default function PortfolioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const isNew = id === 'new';

  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [portfolio, setPortfolio] = useState<Partial<Portfolio>>({
    business_name: '',
    slug: '',
    tagline: '',
    description: '',
    email: '',
    phone: '',
    address: '',
    website: '',
    facebook_url: '',
    twitter_url: '',
    instagram_url: '',
    linkedin_url: '',
    theme: 'modern',
    primary_color: '220 90% 50%',
    secondary_color: '220 20% 95%',
    is_published: false,
  });
  const [services, setServices] = useState<Partial<Service>[]>([]);
  const [clients, setClients] = useState<Partial<Client>[]>([]);
  const [galleryImages, setGalleryImages] = useState<Partial<GalleryImage>[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!isNew && user) {
      fetchPortfolio();
    }
  }, [id, user]);

  const fetchPortfolio = async () => {
    const { data: portfolioData, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !portfolioData) {
      toast({ title: 'Portfolio not found', variant: 'destructive' });
      navigate('/dashboard');
      return;
    }

    setPortfolio(portfolioData);

    // Fetch related data
    const [servicesRes, clientsRes, galleryRes] = await Promise.all([
      supabase.from('services').select('*').eq('portfolio_id', id).order('sort_order'),
      supabase.from('clients').select('*').eq('portfolio_id', id).order('sort_order'),
      supabase.from('gallery_images').select('*').eq('portfolio_id', id).order('sort_order'),
    ]);

    setServices(servicesRes.data || []);
    setClients(clientsRes.data || []);
    setGalleryImages(galleryRes.data || []);
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!portfolio.business_name) {
      toast({ title: 'Business name is required', variant: 'destructive' });
      return;
    }

    setIsSaving(true);

    const slug = portfolio.slug || generateSlug(portfolio.business_name || '');
    
    let portfolioId = id;

    if (isNew) {
      const { data, error } = await supabase
        .from('portfolios')
        .insert({
          business_name: portfolio.business_name || '',
          slug,
          tagline: portfolio.tagline,
          description: portfolio.description,
          logo_url: portfolio.logo_url,
          cover_image_url: portfolio.cover_image_url,
          email: portfolio.email,
          phone: portfolio.phone,
          address: portfolio.address,
          website: portfolio.website,
          facebook_url: portfolio.facebook_url,
          twitter_url: portfolio.twitter_url,
          instagram_url: portfolio.instagram_url,
          linkedin_url: portfolio.linkedin_url,
          theme: portfolio.theme || 'modern',
          primary_color: portfolio.primary_color,
          secondary_color: portfolio.secondary_color,
          is_published: portfolio.is_published || false,
          user_id: user?.id || '',
        })
        .select()
        .single();

      if (error) {
        toast({ title: 'Failed to create portfolio', description: error.message, variant: 'destructive' });
        setIsSaving(false);
        return;
      }
      portfolioId = data.id;
    } else {
      const { error } = await supabase
        .from('portfolios')
        .update({
          business_name: portfolio.business_name || '',
          slug,
          tagline: portfolio.tagline,
          description: portfolio.description,
          logo_url: portfolio.logo_url,
          cover_image_url: portfolio.cover_image_url,
          email: portfolio.email,
          phone: portfolio.phone,
          address: portfolio.address,
          website: portfolio.website,
          facebook_url: portfolio.facebook_url,
          twitter_url: portfolio.twitter_url,
          instagram_url: portfolio.instagram_url,
          linkedin_url: portfolio.linkedin_url,
          theme: portfolio.theme || 'modern',
          primary_color: portfolio.primary_color,
          secondary_color: portfolio.secondary_color,
          is_published: portfolio.is_published || false,
        })
        .eq('id', id!);

      if (error) {
        toast({ title: 'Failed to update portfolio', description: error.message, variant: 'destructive' });
        setIsSaving(false);
        return;
      }
    }

    // Save services
    for (const service of services) {
      if (service.id) {
        await supabase.from('services').update({
          title: service.title || '',
          description: service.description,
          price: service.price,
          icon: service.icon,
          sort_order: service.sort_order || 0,
        }).eq('id', service.id);
      } else if (service.title) {
        await supabase.from('services').insert({
          portfolio_id: portfolioId!,
          title: service.title,
          description: service.description,
          price: service.price,
          icon: service.icon,
          sort_order: service.sort_order || 0,
        });
      }
    }

    // Save clients
    for (const client of clients) {
      if (client.id) {
        await supabase.from('clients').update({
          name: client.name || '',
          logo_url: client.logo_url,
          website_url: client.website_url,
          testimonial: client.testimonial,
          sort_order: client.sort_order || 0,
        }).eq('id', client.id);
      } else if (client.name) {
        await supabase.from('clients').insert({
          portfolio_id: portfolioId!,
          name: client.name,
          logo_url: client.logo_url,
          website_url: client.website_url,
          testimonial: client.testimonial,
          sort_order: client.sort_order || 0,
        });
      }
    }

    // Save gallery
    for (const image of galleryImages) {
      if (image.id) {
        await supabase.from('gallery_images').update({
          image_url: image.image_url || '',
          title: image.title,
          description: image.description,
          sort_order: image.sort_order || 0,
        }).eq('id', image.id);
      } else if (image.image_url) {
        await supabase.from('gallery_images').insert({
          portfolio_id: portfolioId!,
          image_url: image.image_url,
          title: image.title,
          description: image.description,
          sort_order: image.sort_order || 0,
        });
      }
    }

    toast({ title: isNew ? 'Portfolio created!' : 'Portfolio saved!' });
    setIsSaving(false);
    navigate('/dashboard');
  };

  const uploadImage = async (file: File, folder: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${user?.id}/${folder}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio-images')
      .upload(fileName, file);

    if (uploadError) {
      toast({ title: 'Upload failed', variant: 'destructive' });
      return null;
    }

    const { data } = supabase.storage.from('portfolio-images').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file, 'logos');
    if (url) setPortfolio({ ...portfolio, logo_url: url });
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file, 'covers');
    if (url) setPortfolio({ ...portfolio, cover_image_url: url });
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file, 'gallery');
    if (url) {
      setGalleryImages([...galleryImages, { image_url: url, sort_order: galleryImages.length }]);
    }
  };

  const removeService = async (index: number, serviceId?: string) => {
    if (serviceId) {
      await supabase.from('services').delete().eq('id', serviceId);
    }
    setServices(services.filter((_, i) => i !== index));
  };

  const removeClient = async (index: number, clientId?: string) => {
    if (clientId) {
      await supabase.from('clients').delete().eq('id', clientId);
    }
    setClients(clients.filter((_, i) => i !== index));
  };

  const removeGalleryImage = async (index: number, imageId?: string) => {
    if (imageId) {
      await supabase.from('gallery_images').delete().eq('id', imageId);
    }
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="border-b border-border bg-background sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-display text-xl font-bold">
                {isNew ? 'Create Portfolio' : 'Edit Portfolio'}
              </h1>
              <p className="text-sm text-muted-foreground">
                {portfolio.business_name || 'Untitled'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 mr-4">
              <Switch
                checked={portfolio.is_published}
                onCheckedChange={(checked) => setPortfolio({ ...portfolio, is_published: checked })}
              />
              <Label className="text-sm">Published</Label>
            </div>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="clients">Clients</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="theme">Theme</TabsTrigger>
          </TabsList>

          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Business Information</CardTitle>
                <CardDescription>Tell us about your business</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="business_name">Business Name *</Label>
                    <Input
                      id="business_name"
                      value={portfolio.business_name}
                      onChange={(e) => setPortfolio({ ...portfolio, business_name: e.target.value })}
                      placeholder="Your Business Name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="slug">URL Slug</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">/p/</span>
                      <Input
                        id="slug"
                        value={portfolio.slug}
                        onChange={(e) => setPortfolio({ ...portfolio, slug: generateSlug(e.target.value) })}
                        placeholder={generateSlug(portfolio.business_name || 'your-business')}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tagline">Tagline</Label>
                  <Input
                    id="tagline"
                    value={portfolio.tagline || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, tagline: e.target.value })}
                    placeholder="A short slogan or tagline"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={portfolio.description || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, description: e.target.value })}
                    placeholder="Tell visitors about your business..."
                    rows={4}
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Logo</Label>
                    <div className="flex items-center gap-4">
                      {portfolio.logo_url && (
                        <img src={portfolio.logo_url} alt="Logo" className="h-16 w-16 rounded-lg object-cover" />
                      )}
                      <label className="cursor-pointer">
                        <div className="flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm hover:bg-accent">
                          <Upload className="h-4 w-4" />
                          Upload Logo
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Cover Image</Label>
                    <div className="flex items-center gap-4">
                      {portfolio.cover_image_url && (
                        <img src={portfolio.cover_image_url} alt="Cover" className="h-16 w-24 rounded-lg object-cover" />
                      )}
                      <label className="cursor-pointer">
                        <div className="flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm hover:bg-accent">
                          <Upload className="h-4 w-4" />
                          Upload Cover
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                      </label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>How can visitors reach you?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={portfolio.email || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, email: e.target.value })}
                      placeholder="contact@business.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={portfolio.phone || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, phone: e.target.value })}
                      placeholder="+1 234 567 8900"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={portfolio.address || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, address: e.target.value })}
                    placeholder="Your business address"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={portfolio.website || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, website: e.target.value })}
                    placeholder="https://yourbusiness.com"
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="facebook">Facebook</Label>
                    <Input
                      id="facebook"
                      value={portfolio.facebook_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, facebook_url: e.target.value })}
                      placeholder="https://facebook.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter">Twitter / X</Label>
                    <Input
                      id="twitter"
                      value={portfolio.twitter_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, twitter_url: e.target.value })}
                      placeholder="https://twitter.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      value={portfolio.instagram_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, instagram_url: e.target.value })}
                      placeholder="https://instagram.com/..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      value={portfolio.linkedin_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, linkedin_url: e.target.value })}
                      placeholder="https://linkedin.com/..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services">
            <Card>
              <CardHeader>
                <CardTitle>Services / Products</CardTitle>
                <CardDescription>What do you offer?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {services.map((service, index) => (
                  <div key={index} className="flex gap-4 items-start p-4 border rounded-lg">
                    <div className="flex-1 grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Title</Label>
                        <Input
                          value={service.title || ''}
                          onChange={(e) => {
                            const updated = [...services];
                            updated[index] = { ...updated[index], title: e.target.value };
                            setServices(updated);
                          }}
                          placeholder="Service name"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Description</Label>
                        <Input
                          value={service.description || ''}
                          onChange={(e) => {
                            const updated = [...services];
                            updated[index] = { ...updated[index], description: e.target.value };
                            setServices(updated);
                          }}
                          placeholder="Brief description"
                        />
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeService(index, service.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => setServices([...services, { title: '', description: '', sort_order: services.length }])}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Service
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="clients">
            <Card>
              <CardHeader>
                <CardTitle>Clients & Testimonials</CardTitle>
                <CardDescription>Showcase your happy clients</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {clients.map((client, index) => (
                  <div key={index} className="flex gap-4 items-start p-4 border rounded-lg">
                    <div className="flex-1 grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Client Name</Label>
                        <Input
                          value={client.name || ''}
                          onChange={(e) => {
                            const updated = [...clients];
                            updated[index] = { ...updated[index], name: e.target.value };
                            setClients(updated);
                          }}
                          placeholder="Client or company name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Testimonial</Label>
                        <Input
                          value={client.testimonial || ''}
                          onChange={(e) => {
                            const updated = [...clients];
                            updated[index] = { ...updated[index], testimonial: e.target.value };
                            setClients(updated);
                          }}
                          placeholder="What they said about you"
                        />
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeClient(index, client.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => setClients([...clients, { name: '', testimonial: '', sort_order: clients.length }])}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Client
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gallery">
            <Card>
              <CardHeader>
                <CardTitle>Image Gallery</CardTitle>
                <CardDescription>Upload images to showcase your work</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 grid-cols-2 md:grid-cols-4 mb-4">
                  {galleryImages.map((image, index) => (
                    <div key={index} className="relative group aspect-square">
                      <img
                        src={image.image_url}
                        alt={image.title || 'Gallery image'}
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        onClick={() => removeGalleryImage(index, image.id)}
                        className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <label className="cursor-pointer">
                    <div className="aspect-square flex items-center justify-center border-2 border-dashed border-border rounded-lg hover:bg-accent transition-colors">
                      <div className="text-center">
                        <Plus className="h-8 w-8 mx-auto text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Add Image</span>
                      </div>
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
                  </label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="theme">
            <Card>
              <CardHeader>
                <CardTitle>Theme & Appearance</CardTitle>
                <CardDescription>Customize how your portfolio looks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Theme Style</Label>
                  <Select
                    value={portfolio.theme}
                    onValueChange={(value) => setPortfolio({ ...portfolio, theme: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="modern">Modern</SelectItem>
                      <SelectItem value="elegant">Elegant</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  <div className="p-4 border rounded-lg text-center cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setPortfolio({ ...portfolio, theme: 'modern' })}
                  >
                    <div className="w-full h-24 bg-primary/10 rounded mb-2 flex items-center justify-center">
                      <div className="w-8 h-8 bg-primary rounded" />
                    </div>
                    <span className="text-sm font-medium">Modern</span>
                  </div>
                  <div className="p-4 border rounded-lg text-center cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setPortfolio({ ...portfolio, theme: 'elegant' })}
                  >
                    <div className="w-full h-24 bg-secondary rounded mb-2 flex items-center justify-center">
                      <div className="w-12 h-1 bg-foreground rounded" />
                    </div>
                    <span className="text-sm font-medium">Elegant</span>
                  </div>
                  <div className="p-4 border rounded-lg text-center cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setPortfolio({ ...portfolio, theme: 'minimal' })}
                  >
                    <div className="w-full h-24 bg-background border rounded mb-2 flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-foreground rounded-full" />
                    </div>
                    <span className="text-sm font-medium">Minimal</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
