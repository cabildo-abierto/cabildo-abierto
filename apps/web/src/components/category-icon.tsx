import {
    DatabaseIcon, BankIcon, BooksIcon, CoinsIcon, ChatCircleIcon, ChatsCircleIcon,
    MapTrifoldIcon, CookingPotIcon, FilmSlateIcon, FlaskIcon, GlobeHemisphereWestIcon,
    GraduationCapIcon, HandsPrayingIcon, HeartbeatIcon, LightbulbIcon, MusicNotesIcon, PaintBrushIcon,
    PencilSimpleIcon, QuotesIcon, ScalesIcon, ScrollIcon, SoccerBallIcon,
    TagIcon, TreeIcon, UsersThreeIcon, PlantIcon, MaskHappyIcon,
    type Icon, type IconProps,
} from "@phosphor-icons/react";

const categoryIcons: Record<string, Icon> = {
    economia: CoinsIcon,
    filosofia: LightbulbIcon,
    historia: ScrollIcon,
    instituciones: BankIcon,
    cine: FilmSlateIcon,
    musica: MusicNotesIcon,
    "artes-plasticas": PaintBrushIcon,
    teatro: MaskHappyIcon,
    literatura: BooksIcon,
    deporte: SoccerBallIcon,
    "ciencia-tecnologia": FlaskIcon,
    organizacion: UsersThreeIcon,
    "politica-internacional": GlobeHemisphereWestIcon,
    educacion: GraduationCapIcon,
    "derecho-justicia": ScalesIcon,
    "territorio-urbanismo": MapTrifoldIcon,
    ambiente: TreeIcon,
    gastronomia: CookingPotIcon,
    salud: HeartbeatIcon,
    religion: HandsPrayingIcon,
    ediciones: PencilSimpleIcon,
    comentarios: ChatCircleIcon,
    replicas: ChatsCircleIcon,
    "creacion-temas": PlantIcon,
    referencias: QuotesIcon,
    datos: DatabaseIcon,
};

export function CategoryIcon({categoryId, ...props}: IconProps & {categoryId: string}) {
    const IconComponent = categoryIcons[categoryId] ?? TagIcon;
    return <IconComponent aria-hidden="true" {...props}/>;
}
