import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Download, FileCode, FileText } from 'lucide-react';
import type { PortfolioData } from '@/types/portfolio';
import { app } from '@/assets/assets';

export default function PortfolioDownload() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) fetchPortfolio();
  }, [id, user]);

  const fetchPortfolio = async () => {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      navigate('/dashboard');
      return;
    }

    const [servicesRes, clientsRes, galleryRes] = await Promise.all([
      supabase.from('services').select('*').eq('portfolio_id', id).order('sort_order'),
      supabase.from('clients').select('*').eq('portfolio_id', id).order('sort_order'),
      supabase.from('gallery_images').select('*').eq('portfolio_id', id).order('sort_order'),
    ]);

    setPortfolio({
      ...data,
      services: servicesRes.data || [],
      clients: clientsRes.data || [],
      gallery_images: galleryRes.data || [],
    } as PortfolioData);
    setIsLoading(false);
  };

  const generateHTML = () => {
    if (!portfolio) return '';

    const servicesHTML = portfolio.services.length > 0 ? `
    <section class="services" id="services">
      <div class="container">
        <h2>Our Services</h2>
        <div class="services-grid">
          ${portfolio.services.map(s => `
          <div class="service-card">
            <h3>${s.title}</h3>
            ${s.description ? `<p>${s.description}</p>` : ''}
            ${s.price ? `<span class="price">${s.price}</span>` : ''}
          </div>`).join('')}
        </div>
      </div>
    </section>` : '';

    const galleryHTML = portfolio.gallery_images.length > 0 ? `
    <section class="gallery" id="gallery">
      <div class="container">
        <h2>Our Work</h2>
        <div class="gallery-grid">
          ${portfolio.gallery_images.map(img => `
          <div class="gallery-item">
            <img src="${img.image_url}" alt="${img.title || 'Gallery image'}" loading="lazy">
          </div>`).join('')}
        </div>
      </div>
    </section>` : '';

    const clientsHTML = portfolio.clients.length > 0 ? `
    <section class="clients" id="clients">
      <div class="container">
        <h2>Our Clients</h2>
        <div class="clients-grid">
          ${portfolio.clients.map(c => `
          <div class="client-card">
            <h3>${c.name}</h3>
            ${c.testimonial ? `<p class="testimonial">"${c.testimonial}"</p>` : ''}
          </div>`).join('')}
        </div>
      </div>
    </section>` : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${portfolio.tagline || portfolio.business_name}">
  <title>${portfolio.business_name}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="hero">
    <div class="container">
      ${portfolio.logo_url ? `<img src="${portfolio.logo_url}" alt="${portfolio.business_name}" class="logo">` : ''}
      <h1>${portfolio.business_name}</h1>
      ${portfolio.tagline ? `<p class="tagline">${portfolio.tagline}</p>` : ''}
      ${portfolio.email ? `<a href="mailto:${portfolio.email}" class="btn">Get in Touch</a>` : ''}
    </div>
  </header>

  ${portfolio.cover_image_url ? `
  <section class="cover">
    <img src="${portfolio.cover_image_url}" alt="Cover">
  </section>` : ''}

  ${portfolio.description ? `
  <section class="about" id="about">
    <div class="container">
      <h2>About Us</h2>
      <p>${portfolio.description}</p>
    </div>
  </section>` : ''}

  ${servicesHTML}
  ${galleryHTML}
  ${clientsHTML}

  <section class="contact" id="contact">
    <div class="container">
      <h2>Contact Us</h2>
      <div class="contact-info">
        ${portfolio.email ? `<a href="mailto:${portfolio.email}" class="contact-item"><span>📧</span> ${portfolio.email}</a>` : ''}
        ${portfolio.phone ? `<a href="tel:${portfolio.phone}" class="contact-item"><span>📞</span> ${portfolio.phone}</a>` : ''}
        ${portfolio.address ? `<div class="contact-item"><span>📍</span> ${portfolio.address}</div>` : ''}
        ${portfolio.website ? `<a href="${portfolio.website}" target="_blank" class="contact-item"><span>🌐</span> ${portfolio.website}</a>` : ''}
      </div>
      <div class="social-links">
        ${portfolio.facebook_url ? `<a href="${portfolio.facebook_url}" target="_blank">Facebook</a>` : ''}
        ${portfolio.twitter_url ? `<a href="${portfolio.twitter_url}" target="_blank">Twitter</a>` : ''}
        ${portfolio.instagram_url ? `<a href="${portfolio.instagram_url}" target="_blank">Instagram</a>` : ''}
        ${portfolio.linkedin_url ? `<a href="${portfolio.linkedin_url}" target="_blank">LinkedIn</a>` : ''}
      </div>
    </div>
  </section>

  <footer>
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} ${portfolio.business_name}. All rights reserved.</p>
    </div>
  </footer>

  <script src="script.js"></script>
</body>
</html>`;
  };

  const generateCSS = () => {
    const primary = portfolio?.primary_color || '220 90% 50%';
    const secondary = portfolio?.secondary_color || '220 20% 95%';

    return `/* ${portfolio?.business_name} - Portfolio Styles */
:root {
  --primary: hsl(${primary});
  --secondary: hsl(${secondary});
  --background: hsl(0 0% 100%);
  --foreground: hsl(220 20% 10%);
  --muted: hsl(220 10% 45%);
  --border: hsl(220 15% 90%);
  --radius: 0.5rem;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: var(--background);
  color: var(--foreground);
  line-height: 1.6;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

h1, h2, h3 {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
}

/* Hero Section */
.hero {
  background-color: var(--primary);
  color: white;
  padding: 5rem 0;
  text-align: center;
}

.hero .logo {
  width: 100px;
  height: 100px;
  border-radius: var(--radius);
  margin-bottom: 1.5rem;
  object-fit: cover;
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 0.5rem;
}

.hero .tagline {
  font-size: 1.25rem;
  opacity: 0.9;
  margin-bottom: 2rem;
}

.btn {
  display: inline-block;
  background-color: white;
  color: var(--primary);
  padding: 0.75rem 2rem;
  border-radius: var(--radius);
  text-decoration: none;
  font-weight: 600;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

/* Cover */
.cover img {
  width: 100%;
  height: 400px;
  object-fit: cover;
}

/* Sections */
section {
  padding: 4rem 0;
}

section h2 {
  font-size: 2rem;
  text-align: center;
  margin-bottom: 3rem;
}

.about {
  background-color: var(--background);
}

.about p {
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
  font-size: 1.125rem;
  color: var(--muted);
}

/* Services */
.services {
  background-color: var(--secondary);
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.service-card {
  background: white;
  padding: 2rem;
  border-radius: var(--radius);
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.service-card h3 {
  margin-bottom: 0.5rem;
  color: var(--foreground);
}

.service-card p {
  color: var(--muted);
  margin-bottom: 1rem;
}

.service-card .price {
  color: var(--primary);
  font-weight: 600;
  font-size: 1.125rem;
}

/* Gallery */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.gallery-item img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: var(--radius);
  transition: transform 0.3s;
}

.gallery-item img:hover {
  transform: scale(1.02);
}

/* Clients */
.clients {
  background-color: var(--secondary);
}

.clients-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.client-card {
  background: white;
  padding: 2rem;
  border-radius: var(--radius);
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.client-card h3 {
  margin-bottom: 0.75rem;
}

.testimonial {
  font-style: italic;
  color: var(--muted);
}

/* Contact */
.contact-info {
  max-width: 400px;
  margin: 0 auto 2rem;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  text-decoration: none;
  color: var(--foreground);
  border-radius: var(--radius);
  transition: background 0.2s;
}

.contact-item:hover {
  background-color: var(--secondary);
}

.social-links {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.social-links a {
  padding: 0.75rem 1.5rem;
  background: var(--secondary);
  border-radius: 9999px;
  text-decoration: none;
  color: var(--foreground);
  transition: background 0.2s, color 0.2s;
}

.social-links a:hover {
  background: var(--primary);
  color: white;
}

/* Footer */
footer {
  padding: 2rem 0;
  border-top: 1px solid var(--border);
  text-align: center;
  color: var(--muted);
  font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 768px) {
  .hero h1 {
    font-size: 2rem;
  }
  
  .hero .tagline {
    font-size: 1rem;
  }
  
  section {
    padding: 3rem 0;
  }
  
  section h2 {
    font-size: 1.5rem;
  }
}`;
  };

  const generateJS = () => {
    return `// ${portfolio?.business_name} - Portfolio Scripts

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Add animation on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-in');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('section').forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(20px)';
  section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(section);
});

document.addEventListener('DOMContentLoaded', () => {
  // Add animate-in class styles
  const style = document.createElement('style');
  style.textContent = '.animate-in { opacity: 1 !important; transform: translateY(0) !important; }';
  document.head.appendChild(style);
  
  // Trigger hero animation immediately
  document.querySelector('.hero').classList.add('animate-in');
});

console.log('Portfolio loaded successfully!');`;
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadAll = () => {
    downloadFile(generateHTML(), 'index.html', 'text/html');
    setTimeout(() => downloadFile(generateCSS(), 'styles.css', 'text/css'), 1000);
    setTimeout(() => downloadFile(generateJS(), 'script.js', 'text/javascript'), 2000);
  };

  if (authLoading || isLoading) {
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

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="border-b border-border bg-background">
        <div className="container mx-auto flex items-center gap-4 px-4 py-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-sans text-xl font-bold">Download Portfolio</h1>
            <p className="text-sm text-muted-foreground">{portfolio?.business_name}</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className='font-sans'>Export Your Portfolio</CardTitle>
              <CardDescription>
                Download your portfolio as static HTML, CSS, and JavaScript files that you can host anywhere.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={downloadAll} className="w-full" size="lg">
                <Download className="mr-2 h-5 w-5" />
                Download All Files
              </Button>

              <div className="grid gap-4 md:grid-cols-3">
                <Button variant="outline" onClick={() => downloadFile(generateHTML(), 'index.html', 'text/html')}>
                  <FileText className="mr-2 h-4 w-4" />
                  index.html
                </Button>
                <Button variant="outline" onClick={() => downloadFile(generateCSS(), 'styles.css', 'text/css')}>
                  <FileCode className="mr-2 h-4 w-4" />
                  styles.css
                </Button>
                <Button variant="outline" onClick={() => downloadFile(generateJS(), 'script.js', 'text/javascript')}>
                  <FileCode className="mr-2 h-4 w-4" />
                  script.js
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='font-sans'>Hosting Instructions</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none text-muted-foreground">
              <ol className="space-y-2">
                <li>Download all three files (index.html, styles.css, script.js)</li>
                <li>If using images from this app, make sure to update the image URLs or download them separately</li>
                <li>Upload all files to your web hosting provider (Netlify, Vercel, GitHub Pages, etc.)</li>
                <li>Your portfolio is now live!</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
