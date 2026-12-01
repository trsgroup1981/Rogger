<script lang="ts">
  import { onMount } from 'svelte';
  import { Menu, Shirt, X } from 'lucide-svelte';

  let scrolled = $state(false);
  let mobileMenuOpen = $state(false);

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Textiles', href: '#textiles' },
    { name: 'Why Us', href: '#why-choose' },
    { name: 'Blog', href: '#blog' },
    { name: 'Contact', href: '#contact' }
  ];

  onMount(() => {
    const onScroll = () => {
      scrolled = window.scrollY > 50;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });

  function scrollToSection(href: string) {
    mobileMenuOpen = false;
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function scrollToTop(e: MouseEvent) {
    e.preventDefault();
    mobileMenuOpen = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
</script>

<header
  class={`fixed top-0 w-full z-50 transition-all duration-300 ${
    scrolled ? 'navbar-light shadow-sm py-2' : 'bg-transparent py-4'
  }`}
  data-testid="header"
>
  <div class="container-custom">
    <div class="flex items-center justify-between">
      <a
        href="#top"
        onclick={scrollToTop}
        class="flex items-center gap-2"
        data-testid="logo-link"
      >
        <img
          src="/images/logo.png"
          alt="Rogger Apparels Pvt Ltd"
          class="h-14 md:h-16 w-auto"
        />
      </a>

      <nav class="hidden md:flex items-center gap-8" aria-label="Main navigation">
        {#each navLinks as link}
          <a
            href={link.href}
            onclick={(e) => {
              e.preventDefault();
              scrollToSection(link.href);
            }}
            class="text-sm font-medium text-gray-600 hover:text-[#1B4332] transition-colors"
            data-testid={`nav-${link.name.toLowerCase().replace(' ', '-')}-link`}
          >
            {link.name}
          </a>
        {/each}
      </nav>

      <div class="hidden md:flex items-center gap-3">
        <a
          href="#textiles"
          onclick={(e) => {
            e.preventDefault();
            scrollToSection('#textiles');
          }}
          class="flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1B4332] text-white rounded-lg hover:bg-[#2D6A4F] transition-colors"
          data-testid="header-textiles-btn"
        >
          <Shirt class="w-4 h-4" />
          Textiles
        </a>
      </div>

      <button
        type="button"
        class="md:hidden text-gray-700 p-2 cursor-pointer"
        onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        data-testid="mobile-menu-btn"
      >
        {#if mobileMenuOpen}
          <X class="w-6 h-6" />
        {:else}
          <Menu class="w-6 h-6" />
        {/if}
      </button>
    </div>
  </div>
</header>

{#if mobileMenuOpen}
  <div class="fixed inset-0 z-40 md:hidden bg-white pt-20">
    <nav class="flex flex-col items-center gap-6 py-8" aria-label="Mobile navigation">
      {#each navLinks as link}
        <a
          href={link.href}
          onclick={(e) => {
            e.preventDefault();
            scrollToSection(link.href);
          }}
          class="text-lg font-medium text-gray-700 hover:text-[#1B4332] transition-colors"
          data-testid={`mobile-nav-${link.name.toLowerCase().replace(' ', '-')}-link`}
        >
          {link.name}
        </a>
      {/each}

      <div class="flex flex-col gap-3 mt-4 w-full px-6">
        <a
          href="#textiles"
          onclick={(e) => {
            e.preventDefault();
            scrollToSection('#textiles');
          }}
          class="btn-primary text-center"
          data-testid="mobile-textiles-btn"
        >
          <Shirt class="w-4 h-4 inline mr-2" />
          Explore Textiles
        </a>
      </div>
    </nav>
  </div>
{/if}
