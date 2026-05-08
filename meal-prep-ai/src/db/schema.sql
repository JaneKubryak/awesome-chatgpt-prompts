-- Meal Prep AI - Database Schema
-- Run against PostgreSQL 15+

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    daily_extraction_count INT DEFAULT 0,
    last_extraction_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    source_url TEXT NOT NULL,
    title VARCHAR(500) NOT NULL,
    servings INT NOT NULL DEFAULT 1,
    prep_time_minutes INT,
    cook_time_minutes INT,
    steps JSONB NOT NULL DEFAULT '[]',
    total_calories INT,
    total_protein_g DECIMAL(8,1),
    total_carbs_g DECIMAL(8,1),
    total_fat_g DECIMAL(8,1),
    total_fiber_g DECIMAL(8,1),
    total_sugar_g DECIMAL(8,1),
    total_sodium_mg INT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    quantity DECIMAL(8,2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    notes VARCHAR(255),
    calories INT,
    protein_g DECIMAL(8,1),
    carbs_g DECIMAL(8,1),
    fat_g DECIMAL(8,1),
    fiber_g DECIMAL(8,1),
    sugar_g DECIMAL(8,1),
    sodium_mg INT,
    sort_order INT DEFAULT 0
);

CREATE TABLE shopping_lists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) DEFAULT 'Shopping List',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE shopping_list_recipes (
    shopping_list_id UUID REFERENCES shopping_lists(id) ON DELETE CASCADE,
    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
    PRIMARY KEY (shopping_list_id, recipe_id)
);

CREATE TABLE shopping_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shopping_list_id UUID REFERENCES shopping_lists(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    quantity DECIMAL(8,2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'other',
    checked BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0
);

-- Indexes for common queries
CREATE INDEX idx_recipes_user_id ON recipes(user_id);
CREATE INDEX idx_recipes_source_url ON recipes(source_url);
CREATE INDEX idx_ingredients_recipe_id ON ingredients(recipe_id);
CREATE INDEX idx_shopping_items_list_id ON shopping_items(shopping_list_id);
CREATE INDEX idx_shopping_lists_user_id ON shopping_lists(user_id);
