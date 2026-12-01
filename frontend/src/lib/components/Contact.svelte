<script lang="ts">
  import {
    ArrowRight,
    CheckCircle2,
    LoaderCircle,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Send
  } from 'lucide-svelte';
  import { CONTACT_INFO, type TextileProduct } from '$lib/types';

  interface Props {
    selectedProductForQuote?: TextileProduct | null;
    selectedVerticalForQuote?: string;
    onClearQuoteSelection?: () => void;
  }

  let {
    selectedProductForQuote = null,
    selectedVerticalForQuote = '',
    onClearQuoteSelection
  }: Props = $props();

  const interestOptions = [
    { value: 'Premium Apparel', label: 'Premium Apparel' },
    { value: 'Bulk Trading', label: 'Bulk Textile Trading' },
    { value: 'Global Sourcing', label: 'Global Fabric Sourcing' },
    { value: 'Custom Orders', label: 'Custom Orders & Private Label' },
    { value: 'General Inquiry', label: 'General Inquiry' }
  ];

  let form = $state({
    name: '',
    email: '',
    phone: '',
    vertical: '',
    subject: '',
    message: ''
  });

  let additionalInterests = $state<string[]>([]);
  let submitting = $state(false);
  let submitted = $state(false);
  let errorMessage = $state('');

  function getCombinedInterests(): string[] {
    return [...new Set([form.vertical, ...additionalInterests].map((v) => v.trim()).filter(Boolean))];
  }

  function toggleAdditionalInterest(value: string) {
    errorMessage = '';
    if (!form.vertical) {
      form.vertical = value;
      return;
    }
    if (form.vertical === value) {
      if (additionalInterests.length > 0) {
        const [nextPrimary, ...rest] = additionalInterests;
        form.vertical = nextPrimary;
        additionalInterests = rest;
      } else {
        form.vertical = '';
      }
      return;
    }
    if (additionalInterests.includes(value)) {
      additionalInterests = additionalInterests.filter((item) => item !== value);
    } else {
      additionalInterests = [...additionalInterests, value];
    }
  }

  function handlePrimaryVerticalChange() {
    errorMessage = '';
    if (form.vertical && additionalInterests.includes(form.vertical)) {
      additionalInterests = additionalInterests.filter((item) => item !== form.vertical);
    }
  }

  $effect(() => {
    if (selectedProductForQuote) {
      const category = selectedProductForQuote.category || 'Premium Apparel';
      form.vertical = category;
      additionalInterests = additionalInterests.filter((item) => item !== category);
      form.subject = `Quote / Sample Request: ${selectedProductForQuote.title}`;
      if (!form.message) {
        form.message = `Hello Rogger Apparels team, I would like pricing and swatch details for ${selectedProductForQuote.title} (${selectedProductForQuote.fabric_composition}, ${selectedProductForQuote.gsm}).`;
      }
      submitted = false;
    } else if (selectedVerticalForQuote) {
      form.vertical = selectedVerticalForQuote;
      additionalInterests = additionalInterests.filter((item) => item !== selectedVerticalForQuote);
      submitted = false;
    }
  });

  const contactItems = [
    {
      icon: Mail,
      label: 'Email',
      value: CONTACT_INFO.email,
      href: `mailto:${CONTACT_INFO.email}`
    },
    {
      icon: Phone,
      label: 'Phone',
      value: CONTACT_INFO.phoneDisplay,
      href: CONTACT_INFO.phoneHref
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: `${CONTACT_INFO.phoneDisplay} — Chat with us`,
      href: `${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(
        'Hi, I would like to know more about Rogger Apparels textile services.'
      )}`,
      external: true
    },
    {
      icon: MapPin,
      label: 'Address',
      value: CONTACT_INFO.address,
      href: CONTACT_INFO.mapsHref,
      external: true
    }
  ];

  function scrollToForm(verticalPreset?: string) {
    if (verticalPreset) {
      form.vertical = verticalPreset;
    }
    const el = document.getElementById('contact-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function scrollToTextiles() {
    const el = document.querySelector('#textiles');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    submitting = true;
    errorMessage = '';

    const combinedInterests = getCombinedInterests();

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          vertical: combinedInterests.join(', '),
          interests: combinedInterests,
          product_id: selectedProductForQuote?.id ?? null
        })
      });

      const data = await res.json();
      if (!res.ok) {
        errorMessage = data.error || 'Failed to submit form. Please try again.';
        return;
      }

      submitted = true;
      form = {
        name: '',
        email: '',
        phone: '',
        vertical: '',
        subject: '',
        message: ''
      };
      additionalInterests = [];
      if (onClearQuoteSelection) {
        onClearQuoteSelection();
      }
    } catch (err) {
      console.error('Contact form error:', err);
      errorMessage = 'Failed to submit form. Please try again.';
    } finally {
      submitting = false;
    }
  }
</script>

<section id="contact" class="section-padding bg-white relative" data-testid="contact-section">
  <div class="container-custom mb-16">
    <div class="relative bg-[#1B4332] rounded-2xl p-8 md:p-12 text-center overflow-hidden">
      <div
        class="absolute inset-0 bg-cover bg-center opacity-10"
        style="background-image: url('/images/textile-hero.jpg');"
      ></div>

      <div class="relative z-10">
        <h2 class="text-3xl md:text-4xl font-medium tracking-tight text-white font-[Outfit] mb-4">
          Start Your Journey with Rogger
        </h2>

        <p class="text-white/80 max-w-2xl mx-auto mb-8">
          Whether you're looking to source premium fabrics, place wholesale textile orders, or launch custom apparel
          lines, we're here to help you succeed.
        </p>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onclick={() => scrollToForm('Custom Orders')}
            class="bg-white text-[#1B4332] px-8 py-4 rounded-lg font-medium hover:-translate-y-1 transition-transform shadow-lg flex items-center gap-2 cursor-pointer"
            data-testid="cta-quote-btn"
          >
            Request a Quote
            <ArrowRight class="w-4 h-4" />
          </button>

          <button
            type="button"
            onclick={scrollToTextiles}
            class="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-medium hover:bg-white hover:text-[#1B4332] transition-all flex items-center gap-2 cursor-pointer"
            data-testid="cta-textiles-btn"
          >
            Explore Textiles
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>

  <div class="container-custom" id="contact-form">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
      <div>
        <span class="overline mb-4 block">Get In Touch</span>

        <h2 class="text-3xl sm:text-4xl font-medium tracking-tight text-gray-900 font-[Outfit] mb-6">
          Contact <span class="text-[#1B4332]">Us</span>
        </h2>

        <p class="text-gray-600 leading-relaxed mb-8">
          Have questions about our textile collections or bulk orders? Reach out to us and our team will get back to you
          within 24 hours.
        </p>

        <div class="space-y-6">
          {#each contactItems as item}
            {@const Icon = item.icon}
            <a
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              class="flex items-center gap-4 group"
              data-testid={`contact-${item.label.toLowerCase()}-link`}
            >
              <div class="p-3 bg-[#1B4332]/10 rounded-lg group-hover:bg-[#1B4332] transition-colors flex-shrink-0">
                <Icon class="w-5 h-5 text-[#1B4332] group-hover:text-white transition-colors" />
              </div>
              <div>
                <div class="text-gray-500 text-sm">{item.label}</div>
                <div class="text-gray-900 group-hover:text-[#1B4332] transition-colors font-medium">
                  {item.value}
                </div>
              </div>
            </a>
          {/each}
        </div>
      </div>

      <div class="bg-[#FAFAFA] border border-gray-100 rounded-2xl p-8">
        {#if submitted}
          <div class="text-center py-12" data-testid="contact-success-state">
            <div class="w-16 h-16 bg-[#1B4332]/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 class="w-8 h-8 text-[#1B4332]" />
            </div>
            <h3 class="text-2xl font-medium text-gray-900 mb-2">Thank You!</h3>
            <p class="text-gray-600">We've received your message and will get back to you soon.</p>
            <button
              type="button"
              onclick={() => (submitted = false)}
              class="mt-6 text-[#1B4332] hover:text-[#2D6A4F] transition-colors font-medium cursor-pointer"
              data-testid="contact-send-another-btn"
            >
              Send another message
            </button>
          </div>
        {:else}
          <form onsubmit={handleSubmit} class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="contact-name" class="text-gray-700 text-sm font-medium block mb-2">Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  bind:value={form.name}
                  oninput={() => (errorMessage = '')}
                  required
                  class="input-light w-full"
                  placeholder="Your name"
                  data-testid="contact-name-input"
                />
              </div>

              <div>
                <label for="contact-email" class="text-gray-700 text-sm font-medium block mb-2">Email *</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  bind:value={form.email}
                  oninput={() => (errorMessage = '')}
                  required
                  class="input-light w-full"
                  placeholder="your@email.com"
                  data-testid="contact-email-input"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="contact-phone" class="text-gray-700 text-sm font-medium block mb-2">Phone</label>
                <input
                  id="contact-phone"
                  type="tel"
                  name="phone"
                  bind:value={form.phone}
                  oninput={() => (errorMessage = '')}
                  class="input-light w-full"
                  placeholder="+91 96060 53192"
                  data-testid="contact-phone-input"
                />
              </div>

              <div>
                <label for="contact-vertical" class="text-gray-700 text-sm font-medium block mb-2">Interested In</label>
                <select
                  id="contact-vertical"
                  name="vertical"
                  bind:value={form.vertical}
                  onchange={handlePrimaryVerticalChange}
                  class="input-light w-full"
                  data-testid="contact-vertical-select"
                >
                  <option value="">Select...</option>
                  {#each interestOptions as opt}
                    <option value={opt.value}>{opt.label}</option>
                  {/each}
                </select>
              </div>
            </div>

            <div>
              <span class="text-gray-600 text-xs font-medium block mb-2">
                Select multiple interests (optional)
              </span>
              <div class="flex flex-wrap gap-2" data-testid="contact-multi-interests">
                {#each interestOptions as opt}
                  {@const isSelected = form.vertical === opt.value || additionalInterests.includes(opt.value)}
                  <button
                    type="button"
                    onclick={() => toggleAdditionalInterest(opt.value)}
                    aria-pressed={isSelected}
                    class={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-[#1B4332] hover:text-[#1B4332]'
                    }`}
                  >
                    {opt.label}
                  </button>
                {/each}
              </div>
            </div>

            <div>
              <label for="contact-subject" class="text-gray-700 text-sm font-medium block mb-2">Subject *</label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                bind:value={form.subject}
                oninput={() => (errorMessage = '')}
                required
                class="input-light w-full"
                placeholder="How can we help?"
                data-testid="contact-subject-input"
              />
            </div>

            <div>
              <label for="contact-message" class="text-gray-700 text-sm font-medium block mb-2">Message *</label>
              <textarea
                id="contact-message"
                name="message"
                bind:value={form.message}
                oninput={() => (errorMessage = '')}
                required
                rows={4}
                class="input-light w-full resize-none"
                placeholder="Tell us more about your textile requirements..."
                data-testid="contact-message-input"
              ></textarea>
            </div>

            {#if errorMessage}
              <p class="text-red-500 text-sm">{errorMessage}</p>
            {/if}

            <button
              type="submit"
              disabled={submitting}
              class="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="contact-submit-btn"
            >
              {#if submitting}
                <LoaderCircle class="w-5 h-5 animate-spin" />
                Sending...
              {:else}
                <Send class="w-5 h-5" />
                Send Message
              {/if}
            </button>
          </form>
        {/if}
      </div>
    </div>
  </div>
</section>
