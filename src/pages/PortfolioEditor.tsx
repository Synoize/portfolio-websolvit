import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useFullPortfolio, useSavePortfolioData, useDeleteService, useDeleteClient, useDeleteGalleryImage, useUploadImage } from '@/hooks/usePortfolios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Trash2, Plus, Upload, X, Copy, ExternalLink, Eye, User, Building2, Package, Image, Link, Palette } from 'lucide-react';
import type { Portfolio, Service, Client, GalleryImage, ThemeType } from '@/types/portfolio';
import { THEMES } from '@/types/portfolio';
import { app } from '@/assets/assets';

const generateSlug = (name: string) => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

const defaultPortfolio: Partial<Portfolio> = {
  business_name: '',
  slug: '',
  tagline: '',
  description: '',
  full_name: '',
  username: '',
  bio: '',
  email: '',
  phone: '',
  access_key: '',
  address: '',
  website: '',
  facebook_url: '',
  twitter_url: '',
  instagram_url: '',
  linkedin_url: '',
  youtube_url: '',
  whatsapp: '',
  company_size: '',
  founded_year: '',
  industry: '',
  theme: 'modern',
  primary_color: '248 38% 25%',
  secondary_color: '240 4% 96%',
  accent_color: '175 65% 40%',
  is_published: false,
};

export default function PortfolioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const isNew = id === 'new';

  const { data: fullPortfolio, isLoading } = useFullPortfolio(id);
  const savePortfolio = useSavePortfolioData();
  const deleteService = useDeleteService();
  const deleteClient = useDeleteClient();
  const deleteGalleryImage = useDeleteGalleryImage();
  const uploadImage = useUploadImage();

  const [portfolio, setPortfolio] = useState<Partial<Portfolio>>(defaultPortfolio);
  const [services, setServices] = useState<Partial<Service>[]>([]);
  const [clients, setClients] = useState<Partial<Client>[]>([]);
  const [galleryImages, setGalleryImages] = useState<Partial<GalleryImage>[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (fullPortfolio) {
      setPortfolio(fullPortfolio.portfolio);
      setServices(fullPortfolio.services);
      setClients(fullPortfolio.clients);
      setGalleryImages(fullPortfolio.galleryImages);
    }
  }, [fullPortfolio]);

  const handleSave = async () => {
    if (!portfolio.business_name || !user) return;

    const slug = portfolio.slug || generateSlug(portfolio.business_name);

    savePortfolio.mutate(
      {
        isNew,
        portfolioId: id,
        portfolio: {
          business_name: portfolio.business_name,
          slug,
          tagline: portfolio.tagline,
          description: portfolio.description,
          logo_url: portfolio.logo_url,
          cover_image_url: portfolio.cover_image_url,
          hero_image_url: portfolio.hero_image_url,
          full_name: portfolio.full_name,
          username: portfolio.username,
          bio: portfolio.bio,
          email: portfolio.email,
          phone: portfolio.phone,
          access_key: portfolio.access_key,
          address: portfolio.address,
          website: portfolio.website,
          facebook_url: portfolio.facebook_url,
          twitter_url: portfolio.twitter_url,
          instagram_url: portfolio.instagram_url,
          linkedin_url: portfolio.linkedin_url,
          youtube_url: portfolio.youtube_url,
          whatsapp: portfolio.whatsapp,
          company_size: portfolio.company_size,
          founded_year: portfolio.founded_year,
          industry: portfolio.industry,
          theme: portfolio.theme || 'modern',
          primary_color: portfolio.primary_color,
          secondary_color: portfolio.secondary_color,
          accent_color: portfolio.accent_color,
          is_published: portfolio.is_published || false,
          user_id: user.id,
        },
        services,
        clients,
        galleryImages,
      },
      { onSuccess: () => navigate('/dashboard') }
    );
  };

  const handleImageUpload = async (file: File, folder: string) => {
    if (!user) return null;
    return uploadImage.mutateAsync({ userId: user.id, file, folder });
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await handleImageUpload(file, 'heroes');
    if (url) setPortfolio({ ...portfolio, hero_image_url: url });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await handleImageUpload(file, 'logos');
    if (url) setPortfolio({ ...portfolio, logo_url: url });
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await handleImageUpload(file, 'covers');
    if (url) setPortfolio({ ...portfolio, cover_image_url: url });
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await handleImageUpload(file, 'gallery');
    if (url) {
      setGalleryImages([...galleryImages, { image_url: url, sort_order: galleryImages.length }]);
    }
  };

  const removeService = async (index: number, serviceId?: string) => {
    if (serviceId) deleteService.mutate(serviceId);
    setServices(services.filter((_, i) => i !== index));
  };

  const removeClient = async (index: number, clientId?: string) => {
    if (clientId) deleteClient.mutate(clientId);
    setClients(clients.filter((_, i) => i !== index));
  };

  const removeGalleryImage = async (index: number, imageId?: string) => {
    if (imageId) deleteGalleryImage.mutate(imageId);
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  };

  const copyShareLink = () => {
    const link = `${window.location.origin}/p/${portfolio.slug || generateSlug(portfolio.business_name || '')}`;
    navigator.clipboard.writeText(link);
  };

  const selectTheme = (themeId: ThemeType) => {
    const theme = THEMES.find(t => t.id === themeId);
    if (theme) {
      setPortfolio({
        ...portfolio,
        theme: themeId,
        primary_color: theme.colors.primary,
        secondary_color: theme.colors.secondary,
        accent_color: theme.colors.accent,
      });
    }
  };

  if (authLoading || (!isNew && isLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <img
          src={app.icon}
          alt={app.name}
          className="w-32"
          style={{ animation: "zoomInOut 1.5s infinite ease-in-out" }}
        />
      </div>
    );
  }

  const portfolioLink = `${window.location.origin}/p/${portfolio.slug || generateSlug(portfolio.business_name || 'your-portfolio')}`;

  return (
    <div className="min-h-screen bg-secondary/30">
      {/* Header */}
      <header className="border-b border-border bg-background sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-sans text-lg font-bold">{app.name}</h1>
              <p className="text-xs text-muted-foreground">Welcome, {portfolio.full_name || user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/p/${portfolio.slug || 'preview'}`)}>
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Portfolio Link Banner */}
        <div className="mb-6 rounded-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, hsl(var(--destructive)) 0%, hsl(var(--primary)) 80%)' }}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-lg font-semibold text-white font-sans">Your Portfolio Link</h2>
                <p className="text-sm text-white/80">Share your portfolio with the world</p>
              </div>
              <Button
                variant={portfolio.is_published ? "secondary" : "default"}
                size="sm"
                onClick={() => setPortfolio({ ...portfolio, is_published: !portfolio.is_published })}
              >
                {portfolio.is_published ? 'Unpublish' : 'Publish'}
              </Button>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-lg p-3 mt-4">
              <span className="flex-1 text-white font-mono text-sm truncate">{portfolioLink}</span>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={copyShareLink}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => window.open(portfolioLink, '_blank')}>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="w-full justify-start mb-6 bg-background border rounded-lg p-1 h-auto flex-wrap">
            <TabsTrigger value="personal" className="flex items-center gap-2 px-4 py-2">
              <User className="h-4 w-4" />
              Personal
            </TabsTrigger>
            <TabsTrigger value="business" className="flex items-center gap-2 px-4 py-2">
              <Building2 className="h-4 w-4" />
              Business
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2 px-4 py-2">
              <Package className="h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="gallery" className="flex items-center gap-2 px-4 py-2">
              <Image className="h-4 w-4" />
              Gallery
            </TabsTrigger>
            <TabsTrigger value="links" className="flex items-center gap-2 px-4 py-2">
              <Link className="h-4 w-4" />
              Links
            </TabsTrigger>
            <TabsTrigger value="theme" className="flex items-center gap-2 px-4 py-2">
              <Palette className="h-4 w-4" />
              Theme
            </TabsTrigger>
          </TabsList>

          {/* Personal Tab */}
          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Personal Information</CardTitle>
                <CardDescription>Your basic contact details and hero image</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                  {/* Hero Image Upload */}
                  <div className="space-y-2">
                    <Label>Hero Image</Label>
                    <label className="cursor-pointer block">
                      <div className="aspect-[4/3] border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center hover:bg-accent/50 transition-colors overflow-hidden">
                        {portfolio.hero_image_url ? (
                          <img src={portfolio.hero_image_url} alt="Hero" className="w-full h-full object-cover" />
                        ) : (
                          <>
                            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                            <span className="text-sm text-muted-foreground">Click to upload</span>
                          </>
                        )}
                      </div>
                      <input type="file" accept="image/*" className="hidden" onChange={handleHeroUpload} />
                    </label>
                  </div>

                  {/* Personal Fields */}
                  <div className="md:col-span-2 grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="full_name">Full Name</Label>
                      <Input
                        id="full_name"
                        value={portfolio.full_name || ''}
                        onChange={(e) => setPortfolio({ ...portfolio, full_name: e.target.value })}
                        placeholder="Your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        value={portfolio.username || ''}
                        onChange={(e) => setPortfolio({ ...portfolio, username: e.target.value })}
                        placeholder="your_username"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={portfolio.email || ''}
                        onChange={(e) => setPortfolio({ ...portfolio, email: e.target.value })}
                        placeholder="email@example.com"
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
                    <div className="space-y-2">
                      <Label htmlFor="access_key">Web3Forms ACCESS KEY</Label>
                      <Input
                        id="access_key"
                        value={portfolio.access_key || ''}
                        onChange={(e) => setPortfolio({ ...portfolio, access_key: e.target.value })}
                        placeholder="0baff82e-x6dd-4387-u7cd-afd515d78eba"
                      />
                    </div>
                    <div className="flex flex-col justify-end items-start text-sm text-start space-y-2">
                      <p>Click here, to generate YOUR_ACCESS_KEY</p>
                      <a target='__blank' href='https://app.web3forms.com/forms' className='text-primary'>https://app.web3forms.com/onboarding/setup?key={`${portfolio.access_key || 'YOUR_ACCESS_KEY_HERE'}`}</a>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="slug">Custom URL Slug</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground whitespace-nowrap">{window.location.origin}/p/</span>
                        <Input
                          id="slug"
                          value={portfolio.slug || ''}
                          onChange={(e) => setPortfolio({ ...portfolio, slug: generateSlug(e.target.value) })}
                          placeholder={generateSlug(portfolio.full_name || portfolio.business_name || 'your-portfolio')}
                        />
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={portfolio.bio || ''}
                        onChange={(e) => setPortfolio({ ...portfolio, bio: e.target.value })}
                        placeholder="Tell visitors about yourself..."
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Business Tab */}
          <TabsContent value="business">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Business Information</CardTitle>
                <CardDescription>Details about your business or company</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Logo Upload */}
                  <div className="space-y-2">
                    <Label>Business Logo</Label>
                    <div className="flex items-center gap-4">
                      {portfolio.logo_url ? (
                        <img src={portfolio.logo_url} alt="Logo" className="h-20 w-20 rounded-lg object-cover border" />
                      ) : (
                        <div className="h-20 w-20 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                          <Building2 className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                      <label className="cursor-pointer">
                        <div className="flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm hover:bg-accent transition-colors">
                          <Upload className="h-4 w-4" />
                          Upload Logo
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                      </label>
                    </div>
                  </div>

                  {/* Cover Image Upload */}
                  <div className="space-y-2">
                    <Label>Cover Image</Label>
                    <div className="flex items-center gap-4">
                      {portfolio.cover_image_url ? (
                        <img src={portfolio.cover_image_url} alt="Cover" className="h-20 w-32 rounded-lg object-cover border" />
                      ) : (
                        <div className="h-20 w-32 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                          <Image className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                      <label className="cursor-pointer">
                        <div className="flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm hover:bg-accent transition-colors">
                          <Upload className="h-4 w-4" />
                          Upload Cover
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="business_name">Business Name *</Label>
                    <Input
                      id="business_name"
                      value={portfolio.business_name || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, business_name: e.target.value })}
                      placeholder="Your Business Name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tagline">Tagline</Label>
                    <Input
                      id="tagline"
                      value={portfolio.tagline || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, tagline: e.target.value })}
                      placeholder="A catchy slogan"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Input
                      id="industry"
                      value={portfolio.industry || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, industry: e.target.value })}
                      placeholder="e.g., Technology, Healthcare"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company_size">Company Size</Label>
                    <Input
                      id="company_size"
                      value={portfolio.company_size || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, company_size: e.target.value })}
                      placeholder="e.g., 1-10, 11-50, 51-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="founded_year">Founded Year</Label>
                    <Input
                      id="founded_year"
                      value={portfolio.founded_year || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, founded_year: e.target.value })}
                      placeholder="e.g., 2020"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={portfolio.address || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, address: e.target.value })}
                      placeholder="Business address"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Business Description</Label>
                  <Textarea
                    id="description"
                    value={portfolio.description || ''}
                    onChange={(e) => setPortfolio({ ...portfolio, description: e.target.value })}
                    placeholder="Tell visitors about your business..."
                    rows={4}
                  />
                </div>

                {/* Clients Section */}
                <div className="pt-6 border-t">
                  <h3 className="font-semibold mb-4 font-sans">Clients & Testimonials</h3>
                  <div className="space-y-4">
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
                        <Button variant="ghost" size="icon" onClick={() => removeClient(index, client.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                    <Button variant="outline" onClick={() => setClients([...clients, { name: '', testimonial: '', sort_order: clients.length }])}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Client
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Products/Services Tab */}
          <TabsContent value="products">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Products & Services</CardTitle>
                <CardDescription>What do you offer?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {services.map((service, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-4">
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary">Service {index + 1}</Badge>
                      <Button variant="ghost" size="icon" onClick={() => removeService(index, service.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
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
                      <div className="space-y-2">
                        <Label>Price</Label>
                        <Input
                          value={service.price || ''}
                          onChange={(e) => {
                            const updated = [...services];
                            updated[index] = { ...updated[index], price: e.target.value };
                            setServices(updated);
                          }}
                          placeholder="$99/month"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Icon (emoji or text)</Label>
                        <Input
                          value={service.icon || ''}
                          onChange={(e) => {
                            const updated = [...services];
                            updated[index] = { ...updated[index], icon: e.target.value };
                            setServices(updated);
                          }}
                          placeholder="🚀"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={service.description || ''}
                        onChange={(e) => {
                          const updated = [...services];
                          updated[index] = { ...updated[index], description: e.target.value };
                          setServices(updated);
                        }}
                        placeholder="Describe what this service includes..."
                        rows={2}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => setServices([...services, { title: '', description: '', price: '', icon: '', sort_order: services.length }])}
                  className="w-full"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Service or Product
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Gallery Tab */}
          <TabsContent value="gallery">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Image Gallery</CardTitle>
                <CardDescription>Upload images to showcase your work</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                  {galleryImages.map((image, index) => (
                    <div key={index} className="relative group aspect-square">
                      <img
                        src={image.image_url}
                        alt={image.title || 'Gallery image'}
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        onClick={() => removeGalleryImage(index, image.id)}
                        className="absolute top-2 right-2 p-1.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <label className="cursor-pointer">
                    <div className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg hover:bg-accent/50 transition-colors">
                      <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Add Image</span>
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
                  </label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Links Tab */}
          <TabsContent value="links">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Social Links & Website</CardTitle>
                <CardDescription>Connect your social profiles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={portfolio.website || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, website: e.target.value })}
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp">WhatsApp</Label>
                    <Input
                      id="whatsapp"
                      value={portfolio.whatsapp || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, whatsapp: e.target.value })}
                      placeholder="+1234567890"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="facebook">Facebook</Label>
                    <Input
                      id="facebook"
                      value={portfolio.facebook_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, facebook_url: e.target.value })}
                      placeholder="https://facebook.com/yourpage"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter">Twitter / X</Label>
                    <Input
                      id="twitter"
                      value={portfolio.twitter_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, twitter_url: e.target.value })}
                      placeholder="https://twitter.com/yourhandle"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      value={portfolio.instagram_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, instagram_url: e.target.value })}
                      placeholder="https://instagram.com/yourhandle"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      value={portfolio.linkedin_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, linkedin_url: e.target.value })}
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="youtube">YouTube</Label>
                    <Input
                      id="youtube"
                      value={portfolio.youtube_url || ''}
                      onChange={(e) => setPortfolio({ ...portfolio, youtube_url: e.target.value })}
                      placeholder="https://youtube.com/@yourchannel"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Theme Tab */}
          <TabsContent value="theme">
            <Card>
              <CardHeader>
                <CardTitle className='font-sans'>Choose Your Theme</CardTitle>
                <CardDescription>Select a theme that matches your brand</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {THEMES.map((theme) => (
                    <div
                      key={theme.id}
                      onClick={() => selectTheme(theme.id)}
                      className={`p-4 border-2 rounded-xl cursor-pointer transition-all hover:shadow-md ${portfolio.theme === theme.id ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/50'
                        }`}
                    >
                      <div className="aspect-video rounded-lg mb-3 overflow-hidden flex">
                        <div className="w-1/2 h-full" style={{ backgroundColor: `hsl(${theme.colors.primary})` }} />
                        <div className="w-1/4 h-full" style={{ backgroundColor: `hsl(${theme.colors.secondary})` }} />
                        <div className="w-1/4 h-full" style={{ backgroundColor: `hsl(${theme.colors.accent})` }} />
                      </div>
                      <h3 className="font-semibold font-sans text-sm">{theme.name}</h3>
                      <p className="text-xs text-muted-foreground">{theme.description}</p>
                      {portfolio.theme === theme.id && (
                        <Badge className="mt-2" variant="default">Selected</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="sticky bottom-4 mt-6 flex justify-end">
          <Button size="lg" onClick={handleSave} disabled={savePortfolio.isPending} className="shadow-lg">
            <Save className="mr-2 h-5 w-5" />
            {savePortfolio.isPending ? (
              <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"></span>
            ) : 'Save Changes'}
          </Button>
        </div>
      </main>
    </div>
  );
}
