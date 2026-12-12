<script lang="ts">
  import Encart from './composants/Encart.svelte';
  import Frise from './composants/Frise.svelte';
  import { FICHES } from './personnages';

  /* Page d'accueil à plusieurs fiches : chaque joueur ouvre la sienne. */
  const fiches = Object.entries(FICHES);
</script>

<main>
  <h1>Les fiches</h1>
  {#each fiches as [id, f] (id)}
    {@const i = f.personnage.identite}
    <a href="#{id}">
      <Encart>
        <div class="ligne">
          <img src={f.portrait} alt="" />
          <div>
            <b>{i.nom}</b>
            <span class="discret">{i.espece} · {i.classe} {i.niveau}</span>
          </div>
        </div>
      </Encart>
    </a>
  {/each}
  <Frise />
</main>

<style>
  main {
    display: grid;
    align-content: start;
    gap: 16px;
    max-width: 560px;
    min-height: 100vh;
    margin: 0 auto;
    padding: 28px 16px;
    background: var(--page) url(./kit/parchemin.jpg) top center / 100% auto repeat-y;
  }
  h1 {
    margin: 0 0 6px;
    font: 600 34px/1 var(--gothique);
    text-align: center;
    color: var(--rubrique);
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  .ligne {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  img {
    width: 64px;
    height: 64px;
    object-fit: cover;
    object-position: 50% 12%;
    border-radius: 50%;
    border: 2px solid var(--or);
  }
  b {
    display: block;
    font: 600 24px/1.1 var(--gothique);
  }
</style>
