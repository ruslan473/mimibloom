package com.mimibloom.companion;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mimibloom.common.ApiException;
import com.mimibloom.cycle.CyclePhase;
import com.mimibloom.profile.UserProfile;
import com.mimibloom.profile.UserProfileRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CompanionService {

    public record ShopItem(
            String id,
            String category,
            String nameRu,
            String emoji,
            String descriptionRu,
            int priceHearts
    ) {}

    public record CompanionDto(
            String petType,
            String petName,
            int heartsBalance,
            int streakDays,
            String equippedAccessory,
            String equippedTheme,
            List<String> unlockedItems,
            String dailyQuote,
            String careTip
    ) {}

    private static final List<ShopItem> CATALOG = List.of(
            new ShopItem("pink-bow", "ACCESSORY", "Атласный розовый бантик", "🎀", "Классический coquette бантик на ушко", 0),
            new ShopItem("rose-crown", "ACCESSORY", "Венок из роз", "🌹", "Нежные садовые розочки для принцессы", 20),
            new ShopItem("pearl-tiara", "ACCESSORY", "Жемчужная корона", "👑", "Сияющая диадема с сердечками", 35),
            new ShopItem("strawberry-beret", "ACCESSORY", "Клубничный беретик", "🍓", "Сладкий парижский вайб", 25),
            new ShopItem("angel-wings", "ACCESSORY", "Крылышки облачка", "🪽", "Мягкие зефирные крылышки", 45),
            new ShopItem("strawberry-milk", "THEME", "Клубничное молоко", "🍼", "Нежно-розовый зефир и сердечки", 0),
            new ShopItem("rose-garden", "THEME", "Розовый сад", "🌷", "Лепестки роз и бархатный румянец", 20),
            new ShopItem("gingham-ribbon", "THEME", "Клетка-виши и бантики", "🎀", "Винтажный coquette-дневничок", 30),
            new ShopItem("sakura-dream", "THEME", "Мечта Сакуры", "🌸", "Пастельная сакура и облачка", 35)
    );

    private static final Map<CyclePhase, List<String>> PHASE_QUOTES = Map.of(
            CyclePhase.NO_DATA, List.of(
                    "Привет, красотка! Отметь последний цикл, и я буду бережно за всем следить 🎀",
                    "Я твой плюшевый секретик — расскажи, когда были последние месячные 🌸"
            ),
            CyclePhase.MENSTRUATION, List.of(
                    "Я уже заварила клубничный чай и принесла тёплую грелку 🌹 Отдыхай сколько нужно!",
                    "Сегодня можно вообще ничего не успевать — только пледик, тепло и вкусняшки 🩷",
                    "Ты самая нежная принцесса, береги животик и попей тёплой водички 🎀"
            ),
            CyclePhase.FOLLICULAR, List.of(
                    "Смотри, цветочки распускаются! Энергия мягко возвращается к тебе 🌸",
                    "Отличный день для красоты, прогулки и любимого латте 🍓"
            ),
            CyclePhase.FERTILE_WINDOW, List.of(
                    "Ты сегодня просто сияешь ✨ Мир точно заметит твою улыбку!",
                    "Время блеска, розовых бантиков и вдохновения 🎀✨"
            ),
            CyclePhase.OVULATION, List.of(
                    "Пик твоего сияния 👑 Загадывай желание и лови комплименты!",
                    "Настоящая розочка в цвету — сегодня твой самый яркий день 🌹"
            ),
            CyclePhase.LUTEAL, List.of(
                    "Замедляем темп и окружаем себя уютом 🕯️ Ты большая умничка!",
                    "Пора включить любимый сериал и обнять мягкую подушку 🩷"
            ),
            CyclePhase.PMS, List.of(
                    "Официально разрешаю шоколадку, обнимашки и капризничать 🍫🎀",
                    "Если хочется поплакать или съесть весь торт — я рядом и полностью за тебя 🩷"
            ),
            CyclePhase.LATE, List.of(
                    "Цикл слегка задержался — не переживай, такое бывает от стресса или усталости 💌",
                    "Просто обнимаю тебя крепко! Отметь начало, когда всё придёт 🌹"
            )
    );

    private static final Map<CyclePhase, String> PHASE_TIPS = Map.of(
            CyclePhase.NO_DATA, "Нажми «Отметить месячные», чтобы получить точный прогноз.",
            CyclePhase.MENSTRUATION, "Тёплая грелка, магний, вода и мягкая растяжка помогают снять спазмы.",
            CyclePhase.FOLLICULAR, "Хорошее время для новых планов, спорта и свежих ягод/овощей.",
            CyclePhase.FERTILE_WINDOW, "Лёгкость и энергия на высоте — пей больше воды и береги сон.",
            CyclePhase.OVULATION, "Пик сил и настроения — идеальный день порадовать себя чем-то особенным.",
            CyclePhase.LUTEAL, "Добавь чуть больше белка, сложных углеводов и спокойного отдыха вечером.",
            CyclePhase.PMS, "Тёплый душ, поменьше кофеина, побольше уюта и доброго отношения к себе.",
            CyclePhase.LATE, "Если задержка больше 7–10 дней и есть повод волноваться, лучше сделать тест или уточнить у врача."
    );

    private final CompanionProfileRepository companionRepo;
    private final UserProfileRepository userRepo;
    private final ObjectMapper objectMapper;

    public CompanionService(
            CompanionProfileRepository companionRepo,
            UserProfileRepository userRepo,
            ObjectMapper objectMapper
    ) {
        this.companionRepo = companionRepo;
        this.userRepo = userRepo;
        this.objectMapper = objectMapper;
    }

    public CompanionProfile getOrCreate(UserProfile user) {
        return companionRepo.findByUserId(user.getId()).orElseGet(() -> {
            CompanionProfile cp = new CompanionProfile();
            cp.setUserId(user.getId());
            return companionRepo.save(cp);
        });
    }

    public List<ShopItem> getCatalog() {
        return CATALOG;
    }

    public CompanionDto toDto(UserProfile user, CompanionProfile cp, CyclePhase phase) {
        List<String> quotes = PHASE_QUOTES.getOrDefault(phase, PHASE_QUOTES.get(CyclePhase.NO_DATA));
        int idx = Math.floorMod(LocalDate.now().getDayOfYear(), quotes.size());
        return new CompanionDto(
                cp.getPetType(),
                cp.getPetName(),
                cp.getHeartsBalance(),
                cp.getStreakDays(),
                cp.getEquippedAccessory(),
                user.getThemeCode(),
                parseList(cp.getUnlockedItemsJson()),
                quotes.get(idx),
                PHASE_TIPS.getOrDefault(phase, "")
        );
    }

    @Transactional
    public int rewardDailyLog(UserProfile user, LocalDate today) {
        CompanionProfile cp = getOrCreate(user);
        if (today.equals(cp.getLastRewardDate())) {
            return 0;
        }
        if (cp.getLastRewardDate() != null && cp.getLastRewardDate().plusDays(1).equals(today)) {
            cp.setStreakDays(cp.getStreakDays() + 1);
        } else {
            cp.setStreakDays(1);
        }
        cp.setLastRewardDate(today);
        cp.setHeartsBalance(cp.getHeartsBalance() + 10);
        companionRepo.save(cp);
        return 10;
    }

    @Transactional
    public CompanionProfile updatePet(UserProfile user, String petType, String petName) {
        CompanionProfile cp = getOrCreate(user);
        if (petType != null && ("BUNNY".equalsIgnoreCase(petType) || "KITTY".equalsIgnoreCase(petType))) {
            cp.setPetType(petType.toUpperCase());
        }
        if (petName != null && !petName.isBlank()) {
            cp.setPetName(petName.trim());
        }
        return companionRepo.save(cp);
    }

    @Transactional
    public Map<String, Object> petCompanion(UserProfile user) {
        CompanionProfile cp = getOrCreate(user);
        cp.setHeartsBalance(cp.getHeartsBalance() + 1);
        companionRepo.save(cp);
        String msg = "KITTY".equals(cp.getPetType())
                ? cp.getPetName() + " сладко замурлыкала и подарила тебе сердечко! 🐱🩷"
                : cp.getPetName() + " счастливо шевелит ушками и обнимает тебя! 🐰🎀";
        return Map.of("message", msg, "heartsBalance", cp.getHeartsBalance());
    }

    @Transactional
    public CompanionDto unlockOrEquip(UserProfile user, String itemId, CyclePhase phase) {
        ShopItem item = CATALOG.stream()
                .filter(i -> i.id().equals(itemId))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("Украшение не найдено"));

        CompanionProfile cp = getOrCreate(user);
        Set<String> unlocked = new LinkedHashSet<>(parseList(cp.getUnlockedItemsJson()));
        if (!unlocked.contains(item.id())) {
            if (cp.getHeartsBalance() < item.priceHearts()) {
                throw ApiException.badRequest("Нужно ещё " + (item.priceHearts() - cp.getHeartsBalance()) + " сердечек 🩷 Отмечай дни в дневничке!");
            }
            cp.setHeartsBalance(cp.getHeartsBalance() - item.priceHearts());
            unlocked.add(item.id());
            cp.setUnlockedItemsJson(writeList(new ArrayList<>(unlocked)));
        }

        if ("ACCESSORY".equals(item.category())) {
            cp.setEquippedAccessory(item.id());
        } else if ("THEME".equals(item.category())) {
            user.setThemeCode(item.id());
            userRepo.save(user);
        }
        companionRepo.save(cp);
        return toDto(user, cp, phase);
    }

    private List<String> parseList(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of("pink-bow", "strawberry-milk");
        }
    }

    private String writeList(List<String> list) {
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            return "[\"pink-bow\",\"strawberry-milk\"]";
        }
    }
}
