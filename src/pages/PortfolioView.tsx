import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MapPin, Globe, Facebook, Twitter, Instagram, Linkedin, ArrowRight } from 'lucide-react';
import type { PortfolioData } from '@/types/portfolio';

export default function PortfolioView() {
  const { slug } = useParams();
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPortfolio();
  }, [slug]);

  const fetchPortfolio = async () => {
    const { data: portfolioData, error: portfolioError } = await supabase
      .from('portfolios')
      .select('*')
      .eq('slug', slug)
      .single();

    if (portfolioError || !portfolioData) {
      setError('Portfolio not found');
      setIsLoading(false);
      return;
    }

    const [servicesRes, clientsRes, galleryRes] = await Promise.all([
      supabase.from('services').select('*').eq('portfolio_id', portfolioData.id).order('sort_order'),
      supabase.from('clients').select('*').eq('portfolio_id', portfolioData.id).order('sort_order'),
      supabase.from('gallery_images').select('*').eq('portfolio_id', portfolioData.id).order('sort_order'),
    ]);

    setPortfolio({
      ...portfolioData,
      services: servicesRes.data || [],
      clients: clientsRes.data || [],
      gallery_images: galleryRes.data || [],
    });
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading portfolio...</div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Portfolio Not Found</h1>
          <p className="text-muted-foreground">The portfolio you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const themeStyles = {
    modern: {
      hero: 'bg-primary text-primary-foreground',
      section: 'bg-background',
      card: 'bg-card border border-border shadow-sm',
      accent: 'bg-primary',
    },
    elegant: {
      hero: 'bg-foreground text-background',
      section: 'bg-secondary/30',
      card: 'bg-card border-none shadow-lg',
      accent: 'bg-accent',
    },
    minimal: {
      hero: 'bg-background text-foreground border-b border-border',
      section: 'bg-background',
      card: 'bg-transparent border border-border',
      accent: 'bg-foreground',
    },
  };

  const theme = themeStyles[portfolio.theme as keyof typeof themeStyles] || themeStyles.modern;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className={`py-20 ${theme.hero}`}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            {portfolio.logo_url && (
              <img
                src={portfolio.logo_url}
                alt={portfolio.business_name}
                className="h-24 w-24 mx-auto mb-6 rounded-xl object-cover"
              />
            )}
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              {portfolio.business_name}
            </h1>
            {portfolio.tagline && (
              <p className="text-xl opacity-90 mb-8">{portfolio.tagline}</p>
            )}
            {portfolio.email && (
              <Button
                variant={portfolio.theme === 'minimal' ? 'outline' : 'secondary'}
                size="lg"
                onClick={() => window.location.href = `mailto:${portfolio.email}`}
              >
                Get in Touch
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Cover Image */}
      {portfolio.cover_image_url && (
        <section className="relative h-64 md:h-96">
          <img
            src={portfolio.cover_image_url}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        </section>
      )}

      {/* About Section */}
      {portfolio.description && (
        <section className={`py-16 ${theme.section}`}>
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="font-display text-3xl font-bold mb-6 text-foreground">About Us</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">{portfolio.description}</p>
            </div>
          </div>
        </section>
      )}

      {/* Services Section */}
      {portfolio.services.length > 0 && (
        <section className="py-16 bg-secondary/30">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl font-bold mb-12 text-center text-foreground">Our Services</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
              {portfolio.services.map((service) => (
                <div key={service.id} className={`p-6 rounded-xl ${theme.card}`}>
                  <h3 className="font-display text-xl font-semibold mb-3 text-foreground">{service.title}</h3>
                  {service.description && (
                    <p className="text-muted-foreground">{service.description}</p>
                  )}
                  {service.price && (
                    <p className="mt-4 text-lg font-semibold text-primary">{service.price}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery Section */}
      {portfolio.gallery_images.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl font-bold mb-12 text-center text-foreground">Our Work</h2>
            <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto">
              {portfolio.gallery_images.map((image) => (
                <div key={image.id} className="aspect-square rounded-xl overflow-hidden">
                  <img
                    src={image.image_url}
                    alt={image.title || 'Gallery image'}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Clients Section */}
      {portfolio.clients.length > 0 && (
        <section className="py-16 bg-secondary/30">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl font-bold mb-12 text-center text-foreground">Our Clients</h2>
            <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
              {portfolio.clients.map((client) => (
                <div key={client.id} className={`p-6 rounded-xl ${theme.card}`}>
                  <h3 className="font-display text-lg font-semibold mb-2 text-foreground">{client.name}</h3>
                  {client.testimonial && (
                    <p className="text-muted-foreground italic">"{client.testimonial}"</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-3xl font-bold mb-12 text-center text-foreground">Contact Us</h2>
          <div className="max-w-lg mx-auto space-y-4">
            {portfolio.email && (
              <a href={`mailto:${portfolio.email}`} className="flex items-center gap-4 p-4 rounded-lg hover:bg-secondary transition-colors">
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-foreground">{portfolio.email}</span>
              </a>
            )}
            {portfolio.phone && (
              <a href={`tel:${portfolio.phone}`} className="flex items-center gap-4 p-4 rounded-lg hover:bg-secondary transition-colors">
                <Phone className="h-5 w-5 text-primary" />
                <span className="text-foreground">{portfolio.phone}</span>
              </a>
            )}
            {portfolio.address && (
              <div className="flex items-center gap-4 p-4 rounded-lg">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="text-foreground">{portfolio.address}</span>
              </div>
            )}
            {portfolio.website && (
              <a href={portfolio.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-lg hover:bg-secondary transition-colors">
                <Globe className="h-5 w-5 text-primary" />
                <span className="text-foreground">{portfolio.website}</span>
              </a>
            )}
          </div>

          {/* Social Links */}
          <div className="flex justify-center gap-4 mt-8">
            {portfolio.facebook_url && (
              <a href={portfolio.facebook_url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
            )}
            {portfolio.twitter_url && (
              <a href={portfolio.twitter_url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            )}
            {portfolio.instagram_url && (
              <a href={portfolio.instagram_url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
            )}
            {portfolio.linkedin_url && (
              <a href={portfolio.linkedin_url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} {portfolio.business_name}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
