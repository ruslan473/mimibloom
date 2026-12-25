package com.mimibloom.cycle;

public enum CyclePhase {
    NO_DATA("Начнём дневничок", "Отметь дату последних месячных, чтобы увидеть прогноз, овуляцию и фертильные дни 🎀", "happy"),
    MENSTRUATION("Месячные · Дни заботы", "Сейчас важно тепло, пледик, чай и ноль спешки 🌹", "cozy"),
    FOLLICULAR("Фолликулярная фаза", "Энергия мягко возвращается, хочется красоты и вдохновения 🌸", "happy"),
    FERTILE_WINDOW("Фертильные дни", "Дни, когда можно забеременеть · повышенная фертильность ✨", "happy"),
    OVULATION("День овуляции", "Пик фертильности — самый высокий шанс забеременеть ✨👑", "happy"),
    LUTEAL("Лютеиновая фаза", "Спокойный уютный ритм — побалуй себя вкусняшкой 🍓", "happy"),
    PMS("Режим обнимашек (ПМС)", "Могут быть перепады настроения — будь к себе особенно нежной 🩷", "cozy"),
    LATE("Маленькая задержка", "Цикл слегка сдвинулся — не волнуйся, отметь начало, когда придёт 💌", "cozy");

    private final String titleRu;
    private final String subtitleRu;
    private final String mascotMood;

    CyclePhase(String titleRu, String subtitleRu, String mascotMood) {
        this.titleRu = titleRu;
        this.subtitleRu = subtitleRu;
        this.mascotMood = mascotMood;
    }

    public String getTitleRu() { return titleRu; }
    public String getSubtitleRu() { return subtitleRu; }
    public String getMascotMood() { return mascotMood; }
}
