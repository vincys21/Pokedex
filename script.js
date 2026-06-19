let currentOffSet = 0;
let currentPokemonList = [];
let paginaSize = 20;

document.addEventListener("DOMContentLoaded", () => {
  const select = document.getElementById("pageSizeSelect");

  paginaSize = parseInt(select.value);

  select.addEventListener("change", () => {
    paginaSize = parseInt(select.value);
    loadpokemon(0);
  });
  loadpokemon(0);
});

async function loadpokemon(offset = 0) {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon?limit=${paginaSize}&offset=${offset}`,
    );

    if (offset == 0) {
      document.getElementById("btn-precedente").disabled = true;
    } else {
      document.getElementById("btn-precedente").disabled = false;
    }

    if (!response.ok) {
      throw new Error("Errore nel caricamento");
    }
    const data = await response.json();
    currentOffSet = offset;

    console.log(data);

    const pokemonPromises = data.results.map(async (pokemon, index) => {
      const detailResponse = await fetch(pokemon.url);
      const detail = await detailResponse.json();
      return {
        ...detail,
        listIndex: index,
      };
    });

    console.log(pokemonPromises);

    currentPokemonList = await Promise.all(pokemonPromises);

    displayPokemonTable(currentPokemonList);
    aggiornaPaginazione(data, offset);
    if (offset === 0) {
      creaPagina(data.count);
    }

    console.log(currentPokemonList);
  } catch (error) {
    console.error(error);
  }
}

function displayPokemonTable(pokemonList) {
  const tbody = document.getElementById("pokemonTableBody");
  tbody.innerHTML = "";

  function mostraDettagliPokemon(pokemon) {
    const typesHTML = pokemon.types
      .map((e) => {
        const typeName = e.type.name;
        return `<span class="badge ${typeName}">${typeName}</span>`;
      })
      .join(" ");

    const panel = document.getElementById("detailPanel");
    panel.innerHTML = `
    <button id="btnX" onclick="document.getElementById('detailPanel').classList.remove('active')" class=" btn btn-sm"><svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="#1f1f1f"><path d="M0 0h24v24H0z" fill="none"/><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></button>
        <h2>Dettagli di ${pokemon.name}</h2>
        <p>
        <img src="${pokemon.sprites.other.showdown.front_default}" alt="${pokemon.name}" class="pokemon-image">
        </p>
        <p class="pokemon-id">#${pokemon.id.toString().padStart(3, "0")}</p>
        <p class="pokemon-types text-center">${typesHTML}</p>
        <table id="tableDetails">
        <hr>
        <tbdody>
        <p>Statistiche Lotta</p>
        <tr>
      <td>HP</td>
      <td style="text-align: right;">${pokemon.stats[0].base_stat}</td>
    </tr>
    <tr>
      <td>Attack</td>
      <td style="text-align: right;">${pokemon.stats[1].base_stat}</td>
    </tr>
    <tr>
      <td>Defense</td>
      <td style="text-align: right;">${pokemon.stats[2].base_stat}</td>
    </tr>
    <tr>
      <td>Special-attack</td>
      <td style="text-align: right;">${pokemon.stats[3].base_stat}</td>
    </tr>
    <tr>
      <td>Special-defense</td>
      <td style="text-align: right;">${pokemon.stats[4].base_stat}</td>
    </tr>
    <tr>
      <td>Speed</td>
      <td style="text-align: right;">${pokemon.stats[5].base_stat}</td>
    </tr>
    <tr>
      <td>Totale Stats</td>
      <td style="text-align: right;">${
        pokemon.stats[0].base_stat +
        pokemon.stats[1].base_stat +
        pokemon.stats[2].base_stat +
        pokemon.stats[3].base_stat +
        pokemon.stats[4].base_stat +
        pokemon.stats[5].base_stat
      }</td>
    </tr>
    </table>
    <hr>
    <table id="tableDetails">
    <p>Altre statistiche</p>
    <tr>
      <td>Height</td>
      <td style="text-align: right;">${(pokemon.height / 10).toFixed(1)}m</td>
    </tr>
    <tr>
      <td>Weight</td>
      <td style="text-align: right;">${(pokemon.weight / 10).toFixed(1)}kg</td>
    </tr>
    </table>
    `;
    //panel.classList.toggle("detailPanel");

    panel.classList.add("active");
  }

  const button = document.getElementById("imgVol");

  function muto() {
    audio.muted = true;
  }

  function volume() {
    audio.muted = false;
  }

  pokemonList.forEach((pokemon, index) => {
    const row = document.createElement("tr");
    row.addEventListener("click", () => {
      console.log(`Hai premuto su ${pokemon.name}`);
      mostraDettagliPokemon(pokemon);

      if (pokemon.cries && (pokemon.cries.latest || pokemon.cries.legacy)) {
        var audio = new Audio(pokemon.cries.latest || pokemon.cries.legacy);
        audio.volume = 0.2;
        audio
          .play()
          .catch((err) => console.log("Audio non riproducibile:", err));
      }
    });

    const typesHTML = pokemon.types
      .map((t) => {
        const typeName = t.type.name;
        return `<span class="badge ${typeName}">${typeName}</span>`;
      })
      .join(" ");

    row.innerHTML = `
        <td>
            <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}" class="pokemon-image">
        </td>
        <td class="pokemon-name">${pokemon.name}</td>
        <td class="pokemon-id">#${pokemon.id.toString().padStart(3, "0")}</td>
        <td class="pokemon-types text-center">${typesHTML}</td>
        <td>${(pokemon.height / 10).toFixed(1)}m</td>
        <td>${(pokemon.weight / 10).toFixed(1)}kg</td>
        `;
    // per ogni elemento arrya, prendi oggetto type, il name, metti in span sia uno che l'altro, in base al tipo colora
    tbody.appendChild(row);
  });
}

function aggiornaPaginazione(data, offset) {
  //paginazione dinamica che l'utente sceglie la lunghezza
  const pageInfo = document.getElementById("pageInfo");
  const currentPage = Math.floor(offset / paginaSize) + 1;
  const totalPages = Math.ceil(data.count / paginaSize);

  pageInfo.textContent = `Pagina ${currentPage} di ${totalPages} (${data.count} Pokemon totali)`;
}

function creaPagina(data) {
  const totalPages = Math.ceil(data.count / paginaSize);

  let pagination = document.querySelector(".pagination");
  pagination.innerHTML = "";

  for (let i = 1; i <= totalPages; i++) {
    let li = document.createElement("li");
    li.classList.add("page-item");

    let a = document.createElement("a");
    a.classList.add("page-link");
    a.textContent = i;

    a.addEventListener("click", function (e) {
      e.preventDefault();

      let offset = (i - 1) * paginaSize;
      loadpokemon(offset);
    });

    li.appendChild(a);
    pagination.appendChild(li);
  }
}

// function numeriPaginazione(offset,limit) {
//   const btnNext = document.getElementById("btnNext")
//   btnNext.addEventListener("click", () =>{
//     const pagina = Math.floor(offset += 20)
//   })
// }
