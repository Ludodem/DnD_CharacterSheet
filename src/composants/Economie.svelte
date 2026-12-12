<script lang="ts">
  import type { Groupe } from '../moteur/types';
  /* Signe de l'économie d'action : rond = action, triangle = action bonus, étoile = réaction, trait = passif. */
  let { groupe, eteint = false }: { groupe: Groupe; eteint?: boolean } = $props();
</script>

<i class={groupe} class:eteint></i>

<style>
  i {
    flex: none;
    display: inline-block;
  }
  .action {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: #4a6b26;
  }
  .bonus {
    width: 15px;
    height: 13px;
    background: #b5611a;
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
  }
  .reaction {
    width: 15px;
    height: 15px;
    background: #6b3e7c;
    clip-path: polygon(50% 0, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0 50%, 37% 37%);
  }
  .passive {
    width: 13px;
    height: 3px;
    border-radius: 2px;
    background: var(--sourd);
  }
  .eteint {
    background: #000;
    opacity: 0.24;
  }
</style>
