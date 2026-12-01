<script lang="ts">
  import { onMount } from 'svelte';
  import Header from '$lib/components/Header.svelte';
  import Hero from '$lib/components/Hero.svelte';
  import About from '$lib/components/About.svelte';
  import Textiles from '$lib/components/Textiles.svelte';
  import WhyChoose from '$lib/components/WhyChoose.svelte';
  import Testimonials from '$lib/components/Testimonials.svelte';
  import Blog from '$lib/components/Blog.svelte';
  import Contact from '$lib/components/Contact.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import WhatsAppButton from '$lib/components/WhatsAppButton.svelte';
  import type { Article, Testimonial, TextileProduct } from '$lib/types';

  let showLoader = $state(true);
  let products = $state<TextileProduct[]>([]);
  let articles = $state<Article[]>([]);
  let testimonials = $state<Testimonial[]>([]);
  let selectedProductForQuote = $state<TextileProduct | null>(null);
  let selectedVerticalForQuote = $state('');

  onMount(() => {
    const timer = setTimeout(() => {
      showLoader = false;
    }, 600);

    (async () => {
      try {
        const [prodRes, artRes, testRes] = await Promise.all([
          fetch('/api/textiles'),
          fetch('/api/articles'),
          fetch('/api/testimonials')
        ]);

        if (prodRes.ok) {
          const d = await prodRes.json();
          products = d.items || [];
        }
        if (artRes.ok) {
          const d = await artRes.json();
          articles = d.items || [];
        }
        if (testRes.ok) {
          const d = await testRes.json();
          testimonials = d.items || [];
        }
      } catch (err) {
        console.error('Failed to load initial data:', err);
      }
    })();

    return () => clearTimeout(timer);
  });

  function handleRequestQuote(product: TextileProduct | null, category?: string) {
    selectedProductForQuote = product;
    selectedVerticalForQuote = category || '';
  }

  function handleClearQuote() {
    selectedProductForQuote = null;
    selectedVerticalForQuote = '';
  }
</script>

{#if showLoader}
  <div class="fixed inset-0 bg-white flex items-center justify-center z-50">
    <div class="text-center">
      <img src="/images/logo.png" alt="Rogger Apparels" class="h-20 w-auto mx-auto mb-4" />
      <div class="w-32 h-1 bg-gradient-to-r from-transparent via-[#1B4332] to-transparent mx-auto animate-pulse"></div>
    </div>
  </div>
{/if}

<div class="App">
  <main class="bg-[#FAFAFA]" data-testid="home-page">
    <Header />
    <Hero />
    <About />
    <Textiles {products} onRequestQuote={handleRequestQuote} />
    <WhyChoose />
    <Testimonials {testimonials} />
    <Blog {articles} />
    <Contact
      {selectedProductForQuote}
      {selectedVerticalForQuote}
      onClearQuoteSelection={handleClearQuote}
    />
    <Footer />
    <WhatsAppButton />
  </main>
</div>
