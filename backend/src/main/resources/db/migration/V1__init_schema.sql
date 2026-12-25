CREATE TABLE user_profiles (
    id UUID PRIMARY KEY,
    diary_token VARCHAR(64) NOT NULL UNIQUE,
    display_name VARCHAR(60) NOT NULL,
    default_cycle_length INT NOT NULL DEFAULT 28,
    default_period_length INT NOT NULL DEFAULT 5,
    pin_hash VARCHAR(120),
    theme_code VARCHAR(32) NOT NULL DEFAULT 'strawberry-milk',
    discreet_mode BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cycles (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cycles_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
    CONSTRAINT uq_cycles_user_start UNIQUE (user_id, start_date)
);

CREATE INDEX idx_cycles_user_start ON cycles (user_id, start_date DESC);

CREATE TABLE daily_logs (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    log_date DATE NOT NULL,
    flow_level VARCHAR(20) NOT NULL DEFAULT 'NONE',
    mood_code VARCHAR(32),
    symptoms_json TEXT NOT NULL DEFAULT '[]',
    water_cups INT NOT NULL DEFAULT 0,
    pain_level INT NOT NULL DEFAULT 0,
    diary_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_logs_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
    CONSTRAINT uq_logs_user_date UNIQUE (user_id, log_date)
);

CREATE INDEX idx_logs_user_date ON daily_logs (user_id, log_date DESC);

CREATE TABLE companion_profiles (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE,
    pet_type VARCHAR(20) NOT NULL DEFAULT 'BUNNY',
    pet_name VARCHAR(40) NOT NULL DEFAULT 'Мими',
    hearts_balance INT NOT NULL DEFAULT 30,
    streak_days INT NOT NULL DEFAULT 1,
    last_reward_date DATE,
    equipped_accessory VARCHAR(40) NOT NULL DEFAULT 'pink-bow',
    unlocked_items_json TEXT NOT NULL DEFAULT '["pink-bow","strawberry-milk"]',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_companion_user FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
);
