import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { useUiStore } from '../store/uiStore';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export const Contact = () => {
  const { addToast } = useUiStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    addToast("Message sent successfully! We'll get back to you within 24 hours.", "success");
    setFormData({ name: '', email: '', subject: '', message: '' });
    setLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Contact Us — CozyKnots Handmade Crochet</title>
        <meta name="description" content="Reach out to CozyKnots. Ask about custom orders, product care, shipping, or returns." />
        <link rel="canonical" href="https://cozyknots.netlify.app/contact" />
      </Helmet>

      <div className="w-full bg-cream dark:bg-darkBg transition-colors duration-300 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center mb-16">
            <span className="text-xs font-sans font-bold text-brown-soft dark:text-darkText uppercase tracking-widest">
              Get in Touch
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-brown dark:text-ivory mt-2">
              Contact Our Studio
            </h1>
            <div className="w-24 h-1 bg-blush mx-auto mt-4 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 max-w-5xl mx-auto">
            {/* Info details left (5 columns) */}
            <div className="md:col-span-5 flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <h2 className="font-serif text-2xl font-bold text-brown dark:text-ivory">
                  Let's Chat
                </h2>
                <p className="font-sans text-sm text-brown-soft dark:text-darkText leading-relaxed">
                  Have a question about our patterns, yarn choices, or need help with an existing order? Send us a message and we'll reply as soon as possible.
                </p>
              </div>

              <div className="flex flex-col gap-6">
                <div className="flex gap-4 items-center">
                  <div className="p-3 bg-blush/20 text-brown rounded-full dark:bg-blush-deep/20 dark:text-blush">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-sm text-brown dark:text-ivory">Email Us</h3>
                    <p className="font-sans text-xs text-brown-soft dark:text-darkText">hello@cozyknots.com</p>
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="p-3 bg-sage/20 text-sage-deep rounded-full dark:bg-sage-deep/20 dark:text-sage">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-sm text-brown dark:text-ivory">Call Us</h3>
                    <p className="font-sans text-xs text-brown-soft dark:text-darkText">+1 (555) 123-4567</p>
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="p-3 bg-beige/45 text-brown rounded-full dark:bg-darkSurface dark:text-darkText">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-sm text-brown dark:text-ivory">Studio Location</h3>
                    <p className="font-sans text-xs text-brown-soft dark:text-darkText">120 Cozy Lane, Suite A, Austin, TX</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form right (7 columns) */}
            <form onSubmit={handleSubmit} className="md:col-span-7 bg-ivory dark:bg-darkSurface border border-beige/40 dark:border-beige/10 p-8 rounded-2xl shadow-warm flex flex-col gap-5">
              <Input
                label="Your Name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
              />
              <Input
                label="Your Email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
              <Input
                label="Subject"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="How can we help?"
              />
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-sm font-sans font-medium text-brown dark:text-darkText">Message</label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us what's on your mind..."
                  className="w-full px-4 py-3 bg-cream dark:bg-darkSurface border border-beige dark:border-beige/20 rounded-2xl font-sans text-sm text-charcoal dark:text-cream placeholder-brown-soft/60 focus:outline-none focus:ring-2 focus:ring-blush focus:border-transparent transition-all duration-300 min-h-[120px]"
                />
              </div>

              <Button
                type="submit"
                isLoading={loading}
                variant="primary"
                className="w-full flex items-center justify-center gap-2 mt-2"
              >
                <Send className="w-4 h-4" /> Send Message
              </Button>
            </form>
          </div>

        </div>
      </div>
    </>
  );
};

export default Contact;
