import { useParams } from 'react-router-dom';
import { usePortfolioBySlug } from '@/hooks/usePortfolios';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MapPin, Globe, Facebook, Twitter, Instagram, Linkedin, Youtube, ArrowRight, MessageCircle, Send } from 'lucide-react';
import type { ThemeType } from '@/types/portfolio';
import { app } from '@/assets/assets';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';

// Theme configurations for 12 different themes
const getThemeConfig = (theme: ThemeType) => {
  const configs = {
    modern: {
      hero: 'bg-primary/50 text-primary-foreground',
      heroOverlay: '',
      section: 'bg-background',
      sectionAlt: 'bg-secondary/30',
      card: 'bg-card border border-border shadow-sm rounded-xl',
      text: 'text-foreground',
      accent: 'text-primary',
      button: 'bg-white/30 text-primary-foreground hover:bg-white/50',
    },
    elegant: {
      hero: 'bg-stone-900/50 text-stone-50',
      heroOverlay: '',
      section: 'bg-stone-50',
      sectionAlt: 'bg-stone-100',
      card: 'bg-white border-none shadow-xl rounded-none',
      text: 'text-stone-900',
      accent: 'text-amber-600',
      button: 'bg-stone-900 text-stone-50 hover:bg-stone-800',
    },
    minimal: {
      hero: 'bg-white/50 text-black border-b border-gray-200',
      heroOverlay: '',
      section: 'bg-white',
      sectionAlt: 'bg-gray-50',
      card: 'bg-white border border-gray-200 rounded-lg',
      text: 'text-gray-900',
      accent: 'text-gray-600',
      button: 'bg-black text-white hover:bg-gray-800',
    },
    bold: {
      hero: 'bg-red-600/50 text-white',
      heroOverlay: '',
      section: 'bg-white',
      sectionAlt: 'bg-red-50',
      card: 'bg-white border-2 border-red-200 shadow-lg rounded-2xl',
      text: 'text-gray-900',
      accent: 'text-red-600',
      button: 'bg-red-700/80 text-white hover:bg-red-700',
    },
    creative: {
      hero: 'bg-gradient-to-br/50 from-purple-600 via-pink-500 to-orange-400 text-white',
      heroOverlay: '',
      section: 'bg-white',
      sectionAlt: 'bg-purple-50',
      card: 'bg-white border border-purple-200 shadow-lg rounded-3xl',
      text: 'text-gray-900',
      accent: 'text-purple-600',
      button: 'bg-gradient-to-r from-purple-600 to-pink-500 text-white hover:opacity-90',
    },
    corporate: {
      hero: 'bg-blue-900/50 text-white',
      heroOverlay: '',
      section: 'bg-white',
      sectionAlt: 'bg-blue-50',
      card: 'bg-white border border-blue-100 shadow-md rounded-lg',
      text: 'text-gray-900',
      accent: 'text-blue-700',
      button: 'bg-blue-700 text-white hover:bg-blue-800',
    },
    dark: {
      hero: 'bg-gray-950/50 text-white',
      heroOverlay: '',
      section: 'bg-gray-900',
      sectionAlt: 'bg-gray-800',
      card: 'bg-gray-800 border border-gray-700 shadow-xl rounded-xl',
      text: 'text-gray-100',
      accent: 'text-teal-400',
      button: 'bg-teal-500 text-white hover:bg-teal-600',
    },
    nature: {
      hero: 'bg-green-800/50 text-white',
      heroOverlay: '',
      section: 'bg-green-50',
      sectionAlt: 'bg-white',
      card: 'bg-white border border-green-200 shadow-md rounded-2xl',
      text: 'text-gray-900',
      accent: 'text-green-700',
      button: 'bg-green-700 text-white hover:bg-green-800',
    },
    tech: {
      hero: 'bg-gradient-to-r/50 from-indigo-600 to-cyan-500 text-white',
      heroOverlay: '',
      section: 'bg-gray-50',
      sectionAlt: 'bg-indigo-50',
      card: 'bg-white border border-indigo-200 shadow-lg rounded-xl',
      text: 'text-gray-900',
      accent: 'text-indigo-600',
      button: 'bg-indigo-600 text-white hover:bg-indigo-700',
    },
    vintage: {
      hero: 'bg-amber-900/50 text-amber-50',
      heroOverlay: '',
      section: 'bg-amber-50',
      sectionAlt: 'bg-amber-100',
      card: 'bg-white border-2 border-amber-200 shadow-md rounded-none',
      text: 'text-amber-950',
      accent: 'text-amber-700',
      button: 'bg-amber-800 text-amber-50 hover:bg-amber-900',
    },
    luxury: {
      hero: 'bg-black/50 text-white',
      heroOverlay: '',
      section: 'bg-neutral-50',
      sectionAlt: 'bg-white',
      card: 'bg-white border border-neutral-200 shadow-2xl rounded-none',
      text: 'text-neutral-900',
      accent: 'text-amber-500',
      button: 'bg-black text-white hover:bg-neutral-800 border border-amber-500',
    },
    playful: {
      hero: 'bg-gradient-to-br/50 from-pink-500 via-purple-500 to-indigo-500 text-white',
      heroOverlay: '',
      section: 'bg-white',
      sectionAlt: 'bg-pink-50',
      card: 'bg-white border-2 border-pink-200 shadow-lg rounded-3xl',
      text: 'text-gray-900',
      accent: 'text-pink-600',
      button: 'bg-pink-500 text-white hover:bg-pink-600 rounded-full',
    },
  };

  return configs[theme] || configs.modern;
};

export default function PortfolioView() {
  const { slug } = useParams();
  const { data: portfolio, isLoading, error } = usePortfolioBySlug(slug);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setStatus("");

    const formData = new FormData(e.target as HTMLFormElement);
    formData.append("access_key", portfolio.access_key);
    formData.append("subject", `New message for ${portfolio.business_name || portfolio.full_name}`);
    formData.append("replyto", formData.get("user_email") as string);
    formData.append("email", portfolio.email);

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setStatus("Message sent successfully!");
        (e.target as HTMLFormElement).reset();
      } else {
        setStatus("Failed to send message");
      }
    } catch {
      setStatus("Something went wrong!");
    }

    setLoading(false);
  };

  if (isLoading) {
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

  if (error || !portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2 font-sans">Portfolio Not Found</h1>
          <p className="text-muted-foreground">The portfolio you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const theme = getThemeConfig(portfolio.theme as ThemeType);


  return (
    <div className={`min-h-screen max-w-[1400px] mx-auto ${theme.section}`}>

      {/* Hero Section */}
      <section className={`h-screen ${theme.hero} flex justify-center items-center`}>
        <div className="container mx-auto flex justify-center items-center relative h-full">
          <img src={portfolio.hero_image_url || portfolio.cover_image_url} alt="" className=' h-full absolute brightness-30 opacity-50 mx-auto object-cover overflow-hidden' />
          <div className="max-w-4xl mx-auto text-center z-20">

            {portfolio.logo_url && (
              <img
                src={portfolio.logo_url}
                alt={portfolio.business_name}
                className="h-24 w-24 mx-auto mb-6 object-contain"
              />
            )}
            <h1 className="font-sans text-4xl md:text-5xl font-bold mb-4 first-letter:uppercase">
              {portfolio.business_name || portfolio.full_name}
            </h1>
            {portfolio.tagline && (
              <p className={`text-xl opacity-90 mb-4 font-bold ${theme.accent}`}>{portfolio.tagline}</p>
            )}
            {portfolio.bio && (
              <p className="text-lg opacity-80 mb-8 max-w-2xl mx-auto font-light">{portfolio.bio}</p>
            )}
            {portfolio.email && (
              <Button
                className={theme.button}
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

      {/* Hero/Cover Image */}
      {/* {(portfolio.hero_image_url || portfolio.cover_image_url) && (
        <section className="relative h-64 md:h-96">
          <img
            src={portfolio.hero_image_url || portfolio.cover_image_url || ''}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        </section>
      )} */}

      {/* About Section */}
      {portfolio.description && (
        <section className={`py-16 ${theme.section}`}>
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className={`font-sans text-3xl font-bold mb-6 ${theme.text}`}>About Us</h2>
              <p className={`text-lg leading-relaxed opacity-80 font-light ${theme.text}`}>{portfolio.description}</p>

              {/* Business Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                {portfolio.industry && (
                  <div className={`p-6 rounded-lg ${theme.sectionAlt}`}>
                    <p className={`text-sm opacity-60 ${theme.text}`}>Industry</p>
                    <p className={`font-semibold ${theme.text}`}>{portfolio.industry}</p>
                  </div>
                )}
                {portfolio.company_size && (
                  <div className={`p-6 rounded-lg ${theme.sectionAlt}`}>
                    <p className={`text-sm opacity-60 ${theme.text}`}>Team Size</p>
                    <p className={`font-semibold ${theme.text}`}>{portfolio.company_size}</p>
                  </div>
                )}
                {portfolio.founded_year && (
                  <div className={`p-6 rounded-lg ${theme.sectionAlt}`}>
                    <p className={`text-sm opacity-60 ${theme.text}`}>Founded</p>
                    <p className={`font-semibold ${theme.text}`}>{portfolio.founded_year}</p>
                  </div>
                )}
                {portfolio.address && (
                  <div className={`p-6 rounded-lg ${theme.sectionAlt}`}>
                    <p className={`text-sm opacity-60 ${theme.text}`}>Location</p>
                    <p className={`font-semibold first-letter: ${theme.text}`}>{portfolio.address}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Services Section */}
      {portfolio.services.length > 0 && (
        <section className={`py-16 ${theme.sectionAlt}`}>
          <div className="container mx-auto px-4">
            <h2 className={`font-sans text-3xl font-bold mb-12 text-center ${theme.text}`}>Our Services</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
              {portfolio.services.map((service) => (
                <div key={service.id} className={`p-6 ${theme.card}`}>
                  {service.icon && <span className={`text-3xl mb-4 block font-semibold ${theme.text}`}>{service.icon}</span>}
                  <h3 className={`font-sans text-xl mb-3 ${theme.text}`}>{service.title}</h3>
                  {service.description && (
                    <p className={`opacity-70 font-light ${theme.text}`}>{service.description}</p>
                  )}
                  {service.price && (
                    <p className={`mt-4 text-lg font-semibold ${theme.accent}`}>₹{service.price}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery Section */}
      {portfolio.gallery_images.length > 0 && (
        <section className={`py-16 ${theme.section}`}>
          <div className="container mx-auto px-4">
            <h2 className={`font-sans text-3xl font-bold mb-12 text-center ${theme.text}`}>Our Work</h2>
            <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto">
              {portfolio.gallery_images.map((image) => (
                <div key={image.id} className="aspect-square rounded-xl overflow-hidden space-x-4">
                  <img
                    src={image.image_url}
                    alt={image.title || 'Gallery image'}
                    className="w-full h-full object-cover hover:scale-102 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Clients Section */}
      {portfolio.clients.length > 0 && (
        <section className={`py-16 ${theme.sectionAlt}`}>
          <div className="container mx-auto px-4">
            <h2 className={`font-sans text-3xl font-bold mb-12 text-center ${theme.text}`}>Our Clients</h2>
            <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
              {portfolio.clients.map((client) => (
                <div key={client.id} className={`p-6 ${theme.card}`}>
                  <h3 className={`font-sans text-lg font-semibold mb-2 ${theme.text}`}>{client.name}</h3>
                  {client.testimonial && (
                    <p className={`opacity-70 italic font-light ${theme.text}`}>"{client.testimonial}"</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section className={`py-16 ${theme.section} space-y-8`}>
        <Card className={`max-w-xl md:mx-auto ${theme.card} mx-4`}>
          <CardHeader>
            <CardTitle className={`font-sans text-3xl font-bold text-center ${theme.text}`}>
              Get In Touch
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* User Name */}
              <div className={`space-y-1`}>
                <Label htmlFor="user_name" className={theme.text}>Full Name</Label>
                <Input
                  id="user_name"
                  name="user_name"
                  type="name"
                  placeholder="Alice"
                  required
                  className='bg-opacity-10'
                />
              </div>

              {/* User Email */}
              <div className='space-y-1'>
                <Label htmlFor="user_email" className={theme.text}>Your Email</Label>
                <Input
                  id="user_email"
                  name="user_email"
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </div>

              {/* Message */}
              <div className='space-y-1'>
                <Label htmlFor="message" className={theme.text}>Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Write your business message here..."
                  required
                />
              </div>

              {/* Submit Button */}
              <Button type="submit" disabled={loading} className={`w-full ${theme.button}`}>
                {loading ? (
                  <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"></span>
                ) : <>Send Message <Send className="w-4 h-4 ml-2" /></>}
              </Button>

              {status && (
                <p className="text-center text-sm text-muted-foreground mt-2">{status}</p>
              )}
            </form>
          </CardContent>
        </Card>
        <div className="container mx-auto px-4">
          <h2 className={`font-sans text-3xl font-bold mb-12 text-center ${theme.text}`}>Contact Us</h2>
          <div className="max-w-lg mx-auto space-y-4">
            {portfolio.email && (
              <a href={`mailto:${portfolio.email}`} className={`flex items-center gap-4 p-4 rounded-lg ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Mail className={`h-5 w-5 ${theme.accent}`} />
                <span className={theme.text}>{portfolio.email}</span>
              </a>
            )}
            {portfolio.phone && (
              <a href={`tel:${portfolio.phone}`} className={`flex items-center gap-4 p-4 rounded-lg ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Phone className={`h-5 w-5 ${theme.accent}`} />
                <span className={theme.text}>{portfolio.phone}</span>
              </a>
            )}
            {portfolio.whatsapp && (
              <a href={`https://wa.me/${portfolio.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-4 p-4 rounded-lg ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <MessageCircle className={`h-5 w-5 ${theme.accent}`} />
                <span className={theme.text}>WhatsApp</span>
              </a>
            )}
            {portfolio.address && (
              <div className={`flex items-center gap-4 p-4 rounded-lg ${theme.sectionAlt}`}>
                <MapPin className={`h-5 w-5 ${theme.accent}`} />
                <span className={theme.text}>{portfolio.address}</span>
              </div>
            )}
            {portfolio.website && (
              <a href={portfolio.website} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-4 p-4 rounded-lg ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Globe className={`h-5 w-5 ${theme.accent}`} />
                <span className={theme.text}>{portfolio.website}</span>
              </a>
            )}
          </div>

          {/* Social Links */}
          <div className="flex justify-center gap-4 mt-8">
            {portfolio.facebook_url && (
              <a href={portfolio.facebook_url} target="_blank" rel="noopener noreferrer" className={`p-3 rounded-full ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Facebook className={`h-5 w-5 ${theme.accent}`} />
              </a>
            )}
            {portfolio.twitter_url && (
              <a href={portfolio.twitter_url} target="_blank" rel="noopener noreferrer" className={`p-3 rounded-full ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Twitter className={`h-5 w-5 ${theme.accent}`} />
              </a>
            )}
            {portfolio.instagram_url && (
              <a href={portfolio.instagram_url} target="_blank" rel="noopener noreferrer" className={`p-3 rounded-full ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Instagram className={`h-5 w-5 ${theme.accent}`} />
              </a>
            )}
            {portfolio.linkedin_url && (
              <a href={portfolio.linkedin_url} target="_blank" rel="noopener noreferrer" className={`p-3 rounded-full ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Linkedin className={`h-5 w-5 ${theme.accent}`} />
              </a>
            )}
            {portfolio.youtube_url && (
              <a href={portfolio.youtube_url} target="_blank" rel="noopener noreferrer" className={`p-3 rounded-full ${theme.sectionAlt} hover:opacity-80 transition-opacity`}>
                <Youtube className={`h-5 w-5 ${theme.accent}`} />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-8 border-t ${theme.section}`}>
        <div className="container mx-auto px-4 text-center">
          <p className={`text-sm opacity-60 ${theme.text}`}>
            © {new Date().getFullYear()} {portfolio.business_name}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
