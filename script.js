// API pública de diccionario inglés
const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
let currentWordData = null;

const wordInput = document.getElementById('wordInput');
const searchBtn = document.getElementById('searchBtn');
const resultContainer = document.getElementById('resultContainer');
const wordTitle = document.getElementById('wordTitle');
const phoneticEl = document.getElementById('phonetic');
const definitionEl = document.getElementById('definition');
const exampleEl = document.getElementById('example');
const audioPlayer = document.getElementById('audioPlayer');
const saveBtn = document.getElementById('saveBtn');
const saveMessage = document.getElementById('saveMessage');

// Evento de búsqueda
searchBtn.addEventListener('click', () => {
    const word = wordInput.value.trim().toLowerCase();
    if (word === '') {
        alert('✏️ Por favor, ingresa una palabra en inglés');
        return;
    }
    fetchWordDefinition(word);
});

// Función para consumir la API con Fetch
async function fetchWordDefinition(word) {
    try {
        showLoading();
        const response = await fetch(`${API_URL}${word}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                showError(`La palabra "${word}" no existe en el diccionario`);
            } else {
                showError('Error al consultar la API. Intenta más tarde.');
            }
            return;
        }
        
        const data = await response.json();
        if (data && data.length > 0) {
            displayResults(data[0]);
        } else {
            showError('No se encontraron definiciones para esta palabra');
        }
    } catch (error) {
        console.error('Fetch error:', error);
        showError('❌ Error de conexión. ¿Estás conectado a internet?');
    }
}

// Mostrar los resultados en la interfaz
function displayResults(data) {
    currentWordData = data;
    
    // Palabra buscada
    wordTitle.textContent = data.word;
    
    // Pronunciación fonética
    phoneticEl.textContent = data.phonetic || '📢 Pronunciación no disponible';
    
    // Obtener primera definición
    const firstMeaning = data.meanings[0];
    const firstDefinition = firstMeaning.definitions[0];
    const partOfSpeech = firstMeaning.partOfSpeech;
    
    definitionEl.innerHTML = `
        <strong>📖 Definición (${partOfSpeech}):</strong><br>
        ${firstDefinition.definition}
    `;
    
    // Ejemplo de uso
    const exampleText = firstDefinition.example;
    if (exampleText) {
        exampleEl.innerHTML = `<strong>✍️ Ejemplo de uso:</strong><br> "${exampleText}"`;
    } else {
        exampleEl.innerHTML = `<strong>✍️ Ejemplo de uso:</strong><br> No hay ejemplo disponible para esta palabra.`;
    }
    
    // Audio (pronunciación)
    const audioObj = data.phonetics.find(p => p.audio && p.audio.trim() !== '');
    if (audioObj && audioObj.audio) {
        audioPlayer.innerHTML = `
            <strong>🔊 Escucha la pronunciación:</strong><br>
            <audio controls style="width:100%; max-width:300px; margin-top:8px;">
                <source src="${audioObj.audio}" type="audio/mpeg">
                Tu navegador no soporta audio.
            </audio>
        `;
    } else {
        audioPlayer.innerHTML = `<strong>🔊 Audio:</strong> No hay archivo de audio disponible.`;
    }
    
    resultContainer.classList.remove('hidden');
    saveMessage.textContent = '';
}

function showLoading() {
    resultContainer.classList.remove('hidden');
    wordTitle.textContent = '🔎 Buscando...';
    definitionEl.innerHTML = '';
    exampleEl.innerHTML = '';
    audioPlayer.innerHTML = '';
    phoneticEl.textContent = '';
    saveMessage.textContent = '';
}

function showError(message) {
    resultContainer.classList.remove('hidden');
    wordTitle.textContent = '⚠️ Error';
    definitionEl.innerHTML = `<p style="color:#dc2626; font-weight:500;">${message}</p>`;
    exampleEl.innerHTML = '';
    audioPlayer.innerHTML = '';
    phoneticEl.textContent = '';
    currentWordData = null;
    saveMessage.textContent = '';
}

// Botón GUARDAR en base de datos
saveBtn.addEventListener('click', async () => {
    if (!currentWordData) {
        saveMessage.textContent = '⚠️ Primero busca una palabra para guardarla';
        saveMessage.style.color = '#f59e0b';
        return;
    }
    
    // Extraer datos de la API
    const palabra = currentWordData.word;
    const firstMeaning = currentWordData.meanings[0];
    const firstDefinition = firstMeaning.definitions[0];
    const definicion = firstDefinition.definition;
    const ejemplo = firstDefinition.example || 'Ejemplo no disponible';
    
    // Extraer audio
    const audioObj = currentWordData.phonetics.find(p => p.audio && p.audio.trim() !== '');
    const audio = audioObj ? audioObj.audio : '';
    
    // Enviar a PHP para guardar en MySQL
    try {
        const formData = new FormData();
        formData.append('palabra', palabra);
        formData.append('definicion', definicion);
        formData.append('audio', audio);
        formData.append('ejemplo', ejemplo);
        
        const response = await fetch('save_word.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            saveMessage.textContent = '✅ ¡Palabra guardada exitosamente en tu base de datos!';
            saveMessage.style.color = '#10b981';
        } else {
            saveMessage.textContent = `❌ Error al guardar: ${result.error}`;
            saveMessage.style.color = '#dc2626';
        }
    } catch (error) {
        console.error(error);
        saveMessage.textContent = '❌ No se pudo conectar con el servidor (¿PHP/MySQL activo?)';
        saveMessage.style.color = '#dc2626';
    }
});

// Buscar al presionar Enter
wordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});