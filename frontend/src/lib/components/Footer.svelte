<script lang="ts">
  import { Facebook, Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Shirt, Twitter, X } from 'lucide-svelte';
  import { CONTACT_INFO } from '$lib/types';

  const currentYear = new Date().getFullYear();

  const socials = [
    { icon: Facebook, href: '#contact', label: 'Facebook' },
    { icon: Twitter, href: '#contact', label: 'Twitter' },
    { icon: Instagram, href: '#contact', label: 'Instagram' },
    { icon: Linkedin, href: '#contact', label: 'LinkedIn' }
  ];

  const quickLinks = [
    { name: 'About Us', href: '#about' },
    { name: 'Textile Collection', href: '#textiles' },
    { name: 'Why Choose Us', href: '#why-choose' },
    { name: 'Blog', href: '#blog' },
    { name: 'Contact', href: '#contact' }
  ];

  const textileLinks = [
    { name: 'Premium Apparel', href: '#textiles' },
    { name: 'Bulk Trading', href: '#textiles' },
    { name: 'Custom Orders', href: '#textiles' },
    { name: 'Global Sourcing', href: '#textiles' }
  ];

  let legalModal = $state<'privacy' | 'terms' | null>(null);
  let newsletterEmail = $state('');
  let newsletterStatus = $state('');
  let subscribing = $state(false);

  function scrollToSection(href: string) {
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function scrollToTop(e: MouseEvent) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleNewsletter(e: SubmitEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    subscribing = true;
    newsletterStatus = '';
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });
      const data = await res.json();
      if (res.ok) {
        newsletterStatus = data.message || 'Subscribed!';
        newsletterEmail = '';
      } else {
        newsletterStatus = data.error || 'Subscription failed.';
      }
    } catch {
      newsletterStatus = 'Unable to subscribe right now.';
    } finally {
      subscribing = false;
    }
  }
</script>

<footer class="bg-[#1B4332] text-white" data-testid="footer">
  <div class="container-custom py-16">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
      <div>
        <a
          href="#top"
          onclick={scrollToTop}
          class="inline-block mb-6"
          data-testid="footer-logo-link"
        >
          <img src="/images/logo.png" alt="Rogger Apparels Pvt Ltd" class="h-16 w-auto" />
        </a>

        <p class="text-white/70 text-sm leading-relaxed mb-6">
          Delivering excellence in premium textile solutions, apparel manufacturing, and global fabric sourcing since
          1981.
        </p>

        <div class="flex items-center gap-3">
          {#each socials as item}
            {@const Icon = item.icon}
            <a
              href={item.href}
              onclick={(e) => {
                e.preventDefault();
                scrollToSection(item.href);
              }}
              class="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
              aria-label={item.label}
              data-testid={`footer-social-${item.label.toLowerCase()}`}
            >
              <Icon class="w-4 h-4 text-white" />
            </a>
          {/each}
        </div>
      </div>

      <div>
        <h3 class="text-white font-medium mb-6">Quick Links</h3>
        <ul class="space-y-3">
          {#each quickLinks as link}
            <li>
              <a
                href={link.href}
                onclick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                class="text-white/70 hover:text-white transition-colors text-sm"
                data-testid={`footer-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {link.name}
              </a>
            </li>
          {/each}
          <li>
            <a href="/admin" class="text-white/70 hover:text-white transition-colors text-sm">
              Inquiry Portal
            </a>
          </li>
        </ul>
      </div>

      <div>
        <h3 class="text-white font-medium mb-6 flex items-center gap-2">
          <Shirt class="w-4 h-4 text-[#D4A373]" />
          Textiles
        </h3>
        <ul class="space-y-3 mb-8">
          {#each textileLinks as link}
            <li>
              <a
                href={link.href}
                onclick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                class="text-white/70 hover:text-white transition-colors text-sm"
              >
                {link.name}
              </a>
            </li>
          {/each}
        </ul>

        <form onsubmit={handleNewsletter} class="space-y-2">
          <label for="footer-newsletter" class="text-xs uppercase tracking-wider text-white/70 block">
            Fabric Updates
          </label>
          <div class="flex gap-2">
            <input
              id="footer-newsletter"
              type="email"
              bind:value={newsletterEmail}
              placeholder="Your email"
              required
              class="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-[#D4A373]"
            />
            <button
              type="submit"
              disabled={subscribing}
              class="px-3 py-2 rounded-lg bg-[#D4A373] text-[#1B4332] font-medium text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              {subscribing ? '...' : 'Join'}
            </button>
          </div>
          {#if newsletterStatus}
            <p class="text-xs text-[#D4A373]">{newsletterStatus}</p>
          {/if}
        </form>
      </div>

      <div>
        <h3 class="text-white font-medium mb-6">Contact Us</h3>
        <ul class="space-y-4">
          <li class="flex items-start gap-3">
            <Mail class="w-4 h-4 text-[#D4A373] mt-1 flex-shrink-0" />
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              class="text-white/70 hover:text-white transition-colors text-sm break-all"
              data-testid="footer-email-link"
            >
              {CONTACT_INFO.email}
            </a>
          </li>

          <li class="flex items-start gap-3">
            <Phone class="w-4 h-4 text-[#D4A373] mt-1 flex-shrink-0" />
            <a
              href={CONTACT_INFO.phoneHref}
              class="text-white/70 hover:text-white transition-colors text-sm"
              data-testid="footer-phone-link"
            >
              {CONTACT_INFO.phoneDisplay}
            </a>
          </li>

          <li class="flex items-start gap-3">
            <MessageCircle class="w-4 h-4 text-[#D4A373] mt-1 flex-shrink-0" />
            <a
              href={`${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(
                'Hi, I would like to know more about Rogger Apparels textile services.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              class="text-white/70 hover:text-white transition-colors text-sm"
              data-testid="footer-whatsapp-link"
            >
              WhatsApp: {CONTACT_INFO.phoneDisplay}
            </a>
          </li>

          <li class="flex items-start gap-3">
            <MapPin class="w-4 h-4 text-[#D4A373] mt-1 flex-shrink-0" />
            <span class="text-white/70 text-sm">{CONTACT_INFO.address}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>

  <div class="border-t border-white/10">
    <div class="container-custom py-6">
      <div class="flex flex-col md:flex-row items-center justify-between gap-4">
        <p class="text-white/50 text-sm">
          &copy; {currentYear} Rogger Apparels Pvt Ltd. All rights reserved.
        </p>

        <div class="flex items-center gap-6">
          <button
            type="button"
            onclick={() => (legalModal = 'privacy')}
            class="text-white/50 hover:text-white text-sm transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onclick={() => (legalModal = 'terms')}
            class="text-white/50 hover:text-white text-sm transition-colors cursor-pointer"
          >
            Terms of Service
          </button>
        </div>
      </div>
    </div>
  </div>
</footer>

{#if legalModal}
  <div
    class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
  >
    <div class="bg-white text-gray-900 rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xl font-medium font-[Outfit]">
          {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
        </h3>
        <button
          type="button"
          onclick={() => (legalModal = null)}
          class="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 cursor-pointer"
          aria-label="Close modal"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      {#if legalModal === 'privacy'}
        <div class="space-y-3 text-sm text-gray-600 leading-relaxed">
          <p>
            Rogger Apparels Pvt Ltd respects your privacy. Contact details submitted through our inquiry and newsletter
            forms (name, email, phone number, and requirement details) are used solely to respond to your textile and
            apparel requests.
          </p>
          <p>
            We never sell or share customer information with third-party marketers. To update or remove your inquiry
            data, contact us at <a href={`mailto:${CONTACT_INFO.email}`} class="text-[#1B4332] underline">{CONTACT_INFO.email}</a> or call {CONTACT_INFO.phoneDisplay}.
          </p>
        </div>
      {:else}
        <div class="space-y-3 text-sm text-gray-600 leading-relaxed">
          <p>
            All textile specifications, GSM ranges, and minimum order quantities (MOQs) listed on Rogger Apparels Pvt Ltd
            are subject to final lab-dip approval and commercial proforma confirmation.
          </p>
          <p>
            Custom dye lots and private-label apparel orders follow mutually agreed production lead times from our
            Bengaluru headquarters ({CONTACT_INFO.address}).
          </p>
        </div>
      {/if}

      <div class="mt-6 flex justify-end">
        <button
          type="button"
          onclick={() => (legalModal = null)}
          class="btn-primary py-2 px-5 text-sm"
        >
          Close
        </button>
      </div>
    </div>
  </div>
{/if}
