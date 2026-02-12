const cardGrid = document.getElementById('card-grid');
const searchBtn = document.getElementById('searchBtn');
const typeSelect = document.getElementById('typeSelect');

const fetchByType = async () => {
    const type = typeSelect.value;
    if (!type) return;

    cardGrid.innerHTML = "<p class='loading'>Filtering strictly by Type...</p>";

    try {
        const response = await fetch(`https://pokeapi.co/api/v2/type/${type}`);
        const data = await response.json();
        
        const uniqueMap = new Map();

        data.pokemon.forEach(p => {
            const urlParts = p.pokemon.url.split('/');
            const id = urlParts[urlParts.length - 2];

            if (parseInt(id) < 10000 && !uniqueMap.has(id)) {
                uniqueMap.set(id, p.pokemon.url);
            }
        });

        
        const finalUrls = Array.from(uniqueMap.values());

        const detailPromises = finalUrls.map(url => 
            fetch(url).then(res => res.json())
        );
        
        const allPokemonData = await Promise.all(detailPromises);
        renderCards(allPokemonData);

    } catch (error) {
        cardGrid.innerHTML = `<p class="error">Error: ${error.message}</p>`;
    }
};

function renderCards(pokemons) {
    cardGrid.innerHTML = pokemons.map(pokemon => `
        <div class="mini-card" data-type="${pokemon.types[0].type.name}">
            <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}">
            <h3>${pokemon.name}</h3>
            <div class="mini-stats">
                <span>HP: ${pokemon.stats[0].base_stat}</span>
                <span>ATK: ${pokemon.stats[1].base_stat}</span>
            </div>
        </div>
    `).join('');
}

searchBtn.addEventListener('click', fetchByType);
