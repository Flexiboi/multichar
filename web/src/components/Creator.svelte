<script>
  import { onMount } from 'svelte';

  // Default character data
  let character = {
    name: '',
    nationality: 'Dutch',
    gender: 'Male',
    birthdate: '2000-01-01',
  };

  let isGeneratingName = false;

  // Function to trigger the name generation
  async function generateName() {
    if (isGeneratingName) return;
    isGeneratingName = true;
    character.name = 'Generating...'; // Provide feedback to the user

    // Send the request to the client script
    const response = await fetch('https://flex_multichar/requestGeneratedName', {
      method: 'POST',
      body: JSON.stringify({
        gender: character.gender,
        nationality: character.nationality
      }),
    });
    const result = await response.json();
    character.name = result.name;
    isGeneratingName = false;
  }

  // Other functions for your creator...
  function nextStep() {
    // Logic to proceed to the next step
  }
</script>

<div class="creator-container">
  <!-- Other form fields like gender, nationality, etc. would go here -->

  <div class="form-group">
    <label for="name">Character Name</label>
    <div class="name-input-group">
      <input
        type="text"
        id="name"
        placeholder={isGeneratingName ? 'Generating...' : 'Enter or generate a name'}
        bind:value={character.name}
        disabled={isGeneratingName}
      />
      <button on:click={generateName} disabled={isGeneratingName}>
        {#if isGeneratingName}
          <div class="spinner"></div>
          <span>Generating...</span>
        {:else}
          <span>Generate</span>
        {/if}
      </button>
    </div>
  </div>

  <!-- Other form fields and buttons -->
  <button on:click={nextStep}>Continue</button>
</div>

<style>
  .name-input-group {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .name-input-group button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 120px; /* Prevents layout shift when text changes */
  }

  .spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: spin 1s ease-in-out infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>