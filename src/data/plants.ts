export interface Category {
    id: string;
    name: string;
    icon: string;
}

export interface Plant {
    id: string;
    plantName: string;
    subtitle?: string;
    plantType?: string;
    price: number;
    originalPrice?: number;
    onSale?: boolean;
    images: string[];
    description?: string;
    careGuide?: {
        water: string;
        sunlight: string;
        temp: string;
    };
    rating?: number;
    reviews?: Review[];
    category?: string;
    stockQuantity?: number;
    sellerId?: string;
    status?: string;
}

export interface Review {
    id: string;
    user: string;
    initials: string;
    rating: number;
    comment: string;
    image?: string;
}

export interface Suggestion {
    id: string;
    title: string;
    subtitle: string;
    icon: string;
}

export interface CareReminder {
    id: string;
    title: string;
    time: string;
    icon: string;
    done?: boolean;
}

export const categories: Category[] = [
    { id: '1', name: 'Indoor', icon: 'home' },
    { id: '2', name: 'Outdoor', icon: 'tree' },
    { id: '3', name: 'Succulents', icon: 'leaf' },
    { id: '4', name: 'Fruit Trees', icon: 'apple' },
    { id: '5', name: 'Flowering', icon: 'flower' },
    { id: '6', name: 'Herbs', icon: 'sprout' },
    { id: '7', name: 'Climbers', icon: 'pine-tree' },
    { id: '8', name: 'Cacti', icon: 'cactus' },
    { id: '9', name: 'Seeds', icon: 'seed' },
    { id: '10', name: 'Soil & Fertilizer', icon: 'shovel' },
];

export const featuredPlants: Plant[] = [
    {
        id: 'f1',
        plantName: 'Monstera Deliciosa',
        price: 1999,
        images: [
            'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=400&auto=format&fit=crop',
        ],
    },
    {
        id: 'f2',
        plantName: 'Snake Plant',
        price: 1540,
        images: [
            'https://images.unsplash.com/photo-1593482892290-953da227f311?q=80&w=400&auto=format&fit=crop',
        ]
    },
];

export const mangoVarieties: Plant[] = [
    {
        id: 'm1',
        plantName: 'Alphonso Mango',
        price: 1330,
        images: [
            'https://images.unsplash.com/photo-1628156157835-cbab3ba0a931?q=80&w=400&auto=format&fit=crop',
        ],
        description: "A high-quality Alphonso mango sapling, known for its buttery, sweet fruit. This variety is the 'King of Mangoes'. It requires full sun and moderate watering. Ideal for tropical and subtropical climates.",
        careGuide: {
            water: '2x Weekly',
            sunlight: 'Full Sun',
            temp: '20°C - 35°C'
        },
        category: 'Fruit Trees',
        rating: 4.8,
        reviews: [
            {
                id: 'r1',
                user: 'Jane Doe',
                initials: 'JD',
                rating: 5,
                comment: 'Arrived in perfect condition! The packaging was very secure and the sapling looks very healthy with new growth visible.',
            },
            {
                id: 'r2',
                user: 'Mark Robinson',
                initials: 'MR',
                rating: 5,
                comment: 'Fast shipping. Plant is smaller than expected but very healthy. Excited to see it grow!'
            }
        ]
    },
    {
        id: 'm2',
        plantName: 'Kesar Mango',
        price: 1200,
        images: [
            'https://images.unsplash.com/photo-1605333396558-89ce8c3a9dcc?q=80&w=400&auto=format&fit=crop',
        ],
        category: 'Fruit Trees'
    },
    {
        id: 'm3',
        plantName: 'Dasheri Mango',
        price: 1080,
        images: [
            'https://images.unsplash.com/photo-1518731557257-22f2f796af7e?q=80&w=400&auto=format&fit=crop',
        ],
        category: 'Fruit Trees'
    },
    {
        id: 'm4',
        plantName: 'Langra Mango',
        price: 1145,
        images: [
            'https://images.unsplash.com/photo-1582042784795-c1e14930263f?q=80&w=400&auto=format&fit=crop',
        ],
        category: 'Fruit Trees'
    },
];

export const otherFruitTrees: Plant[] = [
    {
        id: 'o1',
        plantName: 'Meyer Lemon',
        price: 1660,
        images: [
            'https://images.unsplash.com/photo-1590423011327-024dc0343a41?q=80&w=400&auto=format&fit=crop',
        ],
        category: 'Fruit Trees'
    },
    {
        id: 'o2',
        plantName: 'Dwarf Pomegranate',
        price: 1870,
        images: [
            'https://images.unsplash.com/photo-1602263059871-331002dc85e3?q=80&w=400&auto=format&fit=crop',
        ],
        category: 'Fruit Trees'
    }
];

// Indoor Plants for Shop / Category page
export const indoorPlants: Plant[] = [
    {
        id: 'i1',
        plantName: 'Monstera Deliciosa',
        subtitle: 'Swiss Cheese Plant',
        price: 3750,
        images: [
            'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=400&auto=format&fit=crop',
        ],
        rating: 4.8,
        category: 'Indoor'
    },
    {
        id: 'i2',
        plantName: 'Golden Pothos',
        subtitle: 'Epipremnum aureum',
        price: 1830,
        images: [
            'https://images.unsplash.com/photo-1572688484438-313a56e6dc34?q=80&w=400&auto=format&fit=crop',
        ],
        rating: 4.6,
        category: 'Indoor'
    },
    {
        id: 'i3',
        plantName: 'Calathea Orbifolia',
        subtitle: 'Prayer Plant',
        price: 3160,
        images: [
            'https://images.unsplash.com/photo-1637967886160-fd78dc3ce3f5?q=80&w=400&auto=format&fit=crop',
        ],
        rating: 4.5,
        category: 'Indoor',
    },
    {
        id: 'i4',
        plantName: 'Snake Plant',
        subtitle: 'Sansevieria Laurentii',
        price: 2410,
        images: [
            'https://images.unsplash.com/photo-1593482892290-953da227f311?q=80&w=400&auto=format&fit=crop',
        ],
        rating: 4.9,
        category: 'Indoor',
    },
];

// Search results mock
export const searchResults: Plant[] = [
    {
        id: 's1',
        plantName: 'Snake Plant Laurentii',
        subtitle: 'Sansevieria trifasciata',
        price: 1999,
        images: [
            'https://images.unsplash.com/photo-1593482892290-953da227f311?q=80&w=400&auto=format&fit=crop',
        ],
        rating: 4.8,
    },
    {
        id: 's2',
        plantName: 'Snake Plant Zeylanica',
        subtitle: 'Dark green stripes',
        price: 1499,
        originalPrice: 1830,
        onSale: true,
        images: [
            'https://images.unsplash.com/photo-1620127807580-990c3ecebd14?q=80&w=400&auto=format&fit=crop',
        ],
        rating: 4.9,
    },
    {
        id: 's3',
        plantName: 'Snake Plant Moonshine',
        subtitle: 'Silvery-green leaves',
        price: 2660,
        images: [
            'https://images.unsplash.com/photo-1599685315640-4e58aa8c8b0e?q=80&w=400&auto=format&fit=crop',
        ],
        rating: 4.7,
    },
];

export const searchSuggestions: Suggestion[] = [
    { id: 'sg1', title: 'Low Light Plants', subtitle: 'Perfect for apartments', icon: 'lightbulb-on-outline' },
    { id: 'sg2', title: 'Pet Friendly Plants', subtitle: 'Safe for cats and dogs', icon: 'paw' },
];

export const shopFilters = ['All Plants', 'Low Light', 'Pet Friendly'];

// Profile data
export const careReminders: CareReminder[] = [
    { id: 'cr1', title: 'Water Monstera Deliciosa', time: 'Due today at 10:00 AM', icon: 'water', done: true },
    { id: 'cr2', title: 'Fertilize Snake Plant', time: 'Tomorrow, 09:30 AM', icon: 'flower-tulip', done: false },
];

export const accountSettings = [
    { id: 'as1', title: 'Order History', icon: 'package-variant' },
    { id: 'as2', title: 'Wishlist & Saved', icon: 'heart' },
    // { id: 'as3', title: 'Notifications', icon: 'bell' },
];

// Helper to get all plants
export const getAllPlants = (): Plant[] => {
    return [...featuredPlants, ...mangoVarieties, ...otherFruitTrees, ...indoorPlants, ...searchResults];
};

export const getPlantById = (id: string): Plant | undefined => {
    return getAllPlants().find(p => p.id === id);
};

export const plantTypeOptions = [
    'Monstera Deliciosa',
    'Snake Plant',
    'Golden Pothos',
    'Calathea Orbifolia',
    'Peace Lily',
    'Spider Plant',
    'ZZ Plant',
    'Rubber Plant',
    'Fiddle Leaf Fig',
    'Philodendron',
    'Aloe Vera',
    'Jade Plant',
    'String of Pearls',
    'Alphonso Mango',
    'Kesar Mango',
    'Dasheri Mango',
    'Langra Mango',
    'Meyer Lemon',
    'Dwarf Pomegranate',
    'Guava',
    'Papaya',
    'Banana Plant',
    'Curry Leaf',
    'Tulsi (Holy Basil)',
    'Rose',
    'Jasmine',
    'Hibiscus',
    'Marigold',
    'Bougainvillea',
];

export const categoryOptions = ['Indoor', 'Outdoor', 'Succulents', 'Fruit Trees', 'Flowering', 'Herbs'];
