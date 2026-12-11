// Mappatura interna per classi CSS di Bootstrap
const bootstrapMapping = {
    'top-left': 'top-0 start-0',
    'top-center': 'top-0 start-50 translate-middle-x',
    'top-right': 'top-0 end-0',
    'middle-left': 'top-50 start-0 translate-middle-y',
    'middle-center': 'top-50 start-50 translate-middle',
    'center': 'top-50 start-50 translate-middle',
    'middle-right': 'top-50 end-0 translate-middle-y',
    'bottom-left': 'bottom-0 start-0',
    'bottom-center': 'bottom-0 start-50 translate-middle-x mb-5',
    'bottom-right': 'bottom-0 end-0'
};

/*Proprietà delle immagini.*/
export const IMAGE_SETTINGS = {
    // --- DEFAULT ---
    'empty.jpg': { id: 1, theme_id: null, max_text_fields: 0, positions: [] },

    // --- TEMA VIAGGI (ID 1) ---
    'travel_1a.jpg': { id: 2, theme_id: 1, max_text_fields: 1, positions: [bootstrapMapping['center']] },
    'travel_1b.jpg': { id: 3, theme_id: 1, max_text_fields: 1, positions: [bootstrapMapping['top-center']] },
    'travel_1c.jpg': { id: 4, theme_id: 1, max_text_fields: 1, positions: [bootstrapMapping['bottom-center']] },
    'travel_1d.jpg': { id: 5, theme_id: 1, max_text_fields: 1, positions: [bootstrapMapping['middle-right']] },
    
    'travel_2a.jpg': { id: 6, theme_id: 1, max_text_fields: 2, positions: [bootstrapMapping['top-left'], bootstrapMapping['bottom-right']] },
    'travel_2b.jpg': { id: 7, theme_id: 1, max_text_fields: 2, positions: [bootstrapMapping['top-right'], bootstrapMapping['bottom-left']] },
    'travel_2c.jpg': { id: 8, theme_id: 1, max_text_fields: 2, positions: [bootstrapMapping['top-center'], bootstrapMapping['bottom-center']] },
    'travel_2d.jpg': { id: 9, theme_id: 1, max_text_fields: 2, positions: [bootstrapMapping['middle-left'], bootstrapMapping['middle-right']] },
    
    'travel_3a.jpg': { id: 10, theme_id: 1, max_text_fields: 3, positions: [bootstrapMapping['top-right'], bootstrapMapping['center'], bootstrapMapping['bottom-right']] },
    'travel_3b.jpg': { id: 11, theme_id: 1, max_text_fields: 3, positions: [bootstrapMapping['top-right'], bootstrapMapping['center'], bootstrapMapping['bottom-left']] },
    'travel_3c.jpg': { id: 12, theme_id: 1, max_text_fields: 3, positions: [bootstrapMapping['top-center'], bootstrapMapping['middle-center'], bootstrapMapping['bottom-center']] },
    'travel_3d.jpg': { id: 13, theme_id: 1, max_text_fields: 3, positions: [bootstrapMapping['top-right'], bootstrapMapping['middle-right'], bootstrapMapping['bottom-center']] },

    // --- TEMA MUSICA (ID 2) ---
    'music_1a.jpg': { id: 14, theme_id: 2, max_text_fields: 1, positions: [bootstrapMapping['bottom-right']] },
    'music_1b.jpg': { id: 15, theme_id: 2, max_text_fields: 1, positions: [bootstrapMapping['top-right']] },
    'music_1c.jpg': { id: 16, theme_id: 2, max_text_fields: 1, positions: [bootstrapMapping['center']] },
    'music_1d.jpg': { id: 17, theme_id: 2, max_text_fields: 1, positions: [bootstrapMapping['middle-left']] },
    
    'music_2a.jpg': { id: 18, theme_id: 2, max_text_fields: 2, positions: [bootstrapMapping['top-right'], bootstrapMapping['bottom-right']] },
    'music_2b.jpg': { id: 19, theme_id: 2, max_text_fields: 2, positions: [bootstrapMapping['bottom-left'], bootstrapMapping['bottom-right']] },
    'music_2c.jpg': { id: 20, theme_id: 2, max_text_fields: 2, positions: [bootstrapMapping['top-right'], bootstrapMapping['bottom-left']] },
    'music_2d.jpg': { id: 21, theme_id: 2, max_text_fields: 2, positions: [bootstrapMapping['top-right'], bootstrapMapping['bottom-right']] },
    
    'music_3a.jpg': { id: 22, theme_id: 2, max_text_fields: 3, positions: [bootstrapMapping['top-center'], bootstrapMapping['middle-left'], bootstrapMapping['bottom-right']] },
    'music_3b.jpg': { id: 23, theme_id: 2, max_text_fields: 3, positions: [bootstrapMapping['top-right'], bootstrapMapping['middle-right'], bootstrapMapping['bottom-left']] },
    'music_3c.jpg': { id: 24, theme_id: 2, max_text_fields: 3, positions: [bootstrapMapping['middle-left'], bootstrapMapping['middle-center'], bootstrapMapping['middle-right']] },
    'music_3d.jpg': { id: 25, theme_id: 2, max_text_fields: 3, positions: [bootstrapMapping['top-center'], bootstrapMapping['bottom-left'], bootstrapMapping['bottom-right']] }
};


export const ALL_IMAGES = Object.entries(IMAGE_SETTINGS).map(([path, data]) => ({
    file_path: path,
    ...data
}));

/*Restituisce le immagini filtrate per tema(serve in Summary From)*/
export const getImagesForTheme = (themeId) => {
    const id = parseInt(themeId, 10);
    return ALL_IMAGES.filter(img => 
        img.theme_id === id || img.id === 1
    );
};