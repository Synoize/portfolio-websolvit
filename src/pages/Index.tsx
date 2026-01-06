import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Briefcase, Palette, Download, Share2, ArrowRight, Check } from 'lucide-react';

export default function Index() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Palette,
      title: 'Beautiful Themes',
      description: 'Choose from multiple professionally designed themes to match your brand.',
    },
    {
      icon: Share2,
      title: 'Easy Sharing',
      description: 'Share your portfolio with a custom link anyone can access.',
    },
    {
      icon: Download,
      title: 'Download & Host',
      description: 'Export as HTML/CSS/JS files and host anywhere you want.',
    },
  ];

  const benefits = [
    'No coding required',
    'Multiple portfolio themes',
    'Custom URL for sharing',
    'Download static files',
    'Image gallery support',
    'Client testimonials',
    'Service listings',
    'Social media links',
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold text-foreground">PortfolioGen</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate('/auth')}>
              Sign In
            </Button>
            <Button onClick={() => navigate('/auth')}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 animate-fade-in">
              Create Stunning Business Portfolios in Minutes
            </h1>
            <p className="text-xl text-muted-foreground mb-10 animate-slide-up">
              Build beautiful, professional portfolios for your business. Share with a custom link or download as static files to host anywhere.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-scale-in">
              <Button size="lg" onClick={() => navigate('/auth')}>
                Create Your Portfolio
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/auth')}>
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <h2 className="font-display text-3xl font-bold text-center text-foreground mb-12">
            Everything You Need
          </h2>
          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-card p-8 rounded-xl border border-border text-center hover:shadow-lg transition-shadow"
              >
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 mb-6">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display text-3xl font-bold text-center text-foreground mb-12">
              Why Choose PortfolioGen?
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50">
                  <div className="flex-shrink-0">
                    <Check className="h-5 w-5 text-success" />
                  </div>
                  <span className="text-foreground">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
            Ready to Showcase Your Business?
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            Join thousands of businesses using PortfolioGen to create stunning online portfolios.
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate('/auth')}
          >
            Get Started Free
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Briefcase className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-foreground">PortfolioGen</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} PortfolioGen. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
