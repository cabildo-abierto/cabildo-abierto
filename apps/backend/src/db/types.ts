import type {ColumnType} from "kysely";

type Generated<T> = T extends ColumnType<infer Select, infer Insert, infer Update>
    ? ColumnType<Select, Insert | undefined, Update>
    : ColumnType<T, T | undefined, T>;

type Timestamp = ColumnType<Date, Date | string, Date | string>;

export type DB = {
    category: {id: string; name: string; kind: 'area' | 'activity'; position: number};
    category_level: {category_id: string; level: number; points: number; name: string};
    topic_category: {topic_id: string; category_id: string};
    gamification_settings: {singleton: boolean; activated_at: Timestamp};
    gamification_identity: {kind: 'participant' | 'document' | 'footnote'; identity_key: string};
    gamification_event: {id: string; actor_id: string; topic_id: string; kind: string; occurred_at: Timestamp;
        recorded_at: Generated<Timestamp>; rule_version: Generated<number>; snapshot: ColumnType<Record<string, unknown>, string, never>};
    gamification_award: {event_id: string; user_id: string; category_id: string; rule: string; points: number};
    user_category_points: {user_id: string; category_id: string; points: ColumnType<string, number, string>};
    api_rate_limit: {
        policy: string;
        client_key: string;
        hits: number;
        expires_at: Timestamp;
    };
    notification: {
        invitation_id: Generated<string | null>;
        id: string;
        recipient_id: string;
        actor_id: string;
        kind: "comment" | "reply" | "replica" | "rejection" | "positive_vote" | "edit" | "topic_invitation";
        source_id: string;
        topic_id: string;
        block_number: string | null;
        target_id: string;
        document_block_id: string | null;
        created_at: Generated<Timestamp>;
        read_at: Timestamp | null;
    };
    search_source: {
        id: Generated<string>;
        kind: import('@cabildo-abierto/api').SearchSourceKind;
        block_version_id: Generated<string | null>; title_edit_id: Generated<string | null>;
        comment_id: Generated<string | null>; file_id: Generated<string | null>; dataset_source_id: Generated<string | null>;
        extractor_version: Generated<number>; content_hash: Generated<string | null>;
        indexed_at: Generated<Timestamp | null>; last_checked_at: Generated<Timestamp | null>;
        status: Generated<'pending' | 'ready' | 'failed'>;
        generation: Generated<string>; indexed_generation: Generated<string>;
        attempts: Generated<number>; retry_at: Generated<Timestamp>;
        lease_token: Generated<string | null>; lease_until: Generated<Timestamp | null>; last_error: Generated<string | null>;
    };
    search_entry: {
        id: Generated<string>; source_id: string; segment_number: number;
        block_type_id: Generated<string | null>; title_text: Generated<string>; body_text: Generated<string>;
        location: ColumnType<Record<string, number>, string | undefined, string>;
        search_config: Generated<string>;
        is_visible: Generated<boolean>; is_current: Generated<boolean>; indexed_at: Generated<Timestamp>;
        search_vector: ColumnType<string, never, never>;
    };
    search_reference: {
        id: Generated<string>; source_id: string; topic_id: string;
        block_version_id: Generated<string | null>; title_edit_id: Generated<string | null>; comment_id: Generated<string | null>;
        is_visible: Generated<boolean>; is_current: Generated<boolean>;
        is_selected: Generated<boolean>; is_deleted: Generated<boolean>;
    };
    migration: {
        migration_id: Generated<string>;
        run_date: Timestamp;
        file_name: string;
    };
    user: {
        created_at: ColumnType<Date | null, Date | string | undefined, Date | string>;
        badge_category_id: Generated<string | null>;
        id: Generated<string>;
        username: string;
        email: string;
        password_hash: string;
    };
    api_token: {
        id: string;
        user_id: string;
        name: string;
        token_hash: string;
        token_prefix: string;
        created_at: Generated<Timestamp>;
        expires_at: Timestamp;
    };
    session: {
        token_hash: string;
        user_id: string;
        created_at: Generated<Timestamp>;
        expires_at: Timestamp;
    };
    topic_member: {
        topic_id: string;
        user_id: string;
        role: 'member' | 'admin';
        created_at: Generated<Timestamp>;
    };
    topic_invitation: {
        id: string;
        topic_id: string;
        recipient_id: string;
        inviter_id: string;
        role: 'member' | 'admin';
        status: Generated<'pending' | 'accepted' | 'declined' | 'cancelled'>;
        created_at: Generated<Timestamp>;
        resolved_at: Timestamp | null;
    };
    topic: {
        creator_id: string;
        visibility: Generated<'public' | 'private'>;
        id: string;
        title: string;
        slug: string;
    };
    topic_redirect: {
        slug: string;
        topic_id: string;
        edit_id: string;
    };
    topic_connection: {
        connection_id: string;
        topic_id: string;
        viewer_id: string;
        mode: string;
        expires_at: Timestamp;
    };
    record: {
        id: string;
        type_id: string;
        created_at: Generated<Timestamp>;
        author_id: string;
        deleted: Generated<boolean>;
    };
    record_type: {
        id: string;
        name: string;
    };
    block_version: {
        id: string;
        topic_id: string;
        block_number: string;
        content: string;
        order: string;
        edit_id: string;
        deleted: Generated<boolean>;
    };
    edit: {
        category_ids: ColumnType<string[] | null, string | undefined, string>;
        title: Generated<string | null>;
        id: string;
        topic_id: string;
        message: string | null;
    };
    block: {
        topic_id: string;
        block_number: string;
        type_id: string;
    };
    block_type: {
        id: string;
        name: string;
    };
    comment: {
        document_block_id: Generated<string | null>;
        id: string;
        topic_id: string;
        comment_number: string;
        root_id: string;
        reply_to_id: string;
        content: string;
        block_number: string | null;
        edit_id: string | null;
    };
    file: {
        id: string; author_id: string; created_at: Generated<Timestamp>;
        format: Generated<string | null>; preview_file_id: Generated<string | null>;
        preview_status: Generated<string>; preview_error: Generated<string | null>;
        name: string; bucket: string; key: string; mime: string; size: number; sha256: string;
    };
    image_asset: {file_id: string; width: number; height: number};
    image: {id: string; file_id: string; width_percent: number; alignment: string; flow: string; alt: string; caption: string};
    dataset_source: {
        id: string; file_id: string | null; source_url: string | null; snapshot_id: Generated<string | null>; source_format: 'csv' | 'json'; jq_filter: string | null;
        checked_at: Generated<Timestamp | null>; etag: Generated<string | null>; last_modified: Generated<string | null>;
        status: Generated<string>; error: Generated<string | null>; lease_token: Generated<string | null>; lease_until: Generated<Timestamp | null>;
    };
    dataset_snapshot: {
        id: string; source_id: string; bucket: string; key: string; content_hash: string;
        columns: ColumnType<import('@cabildo-abierto/api').DatasetColumn[], string, string>;
        csv_options: ColumnType<import('@cabildo-abierto/api').CSVOptions & {inputBytes?: number}, string, string>;
        column_bytes: ColumnType<number[], string, string>;
        row_count: number; size_bytes: number; created_at: Generated<Timestamp>; retired_at: Generated<Timestamp | null>;
    };
    dataset: {
        id: string; title: string; description: string; source_id: string;
        columns: ColumnType<import("@cabildo-abierto/api").DatasetColumn[], string, string>;
        csv_options: ColumnType<import("@cabildo-abierto/api").CSVOptions, string, string>;
    };
    visualization: {
        id: string; query: string; query_mode: 'auto' | 'custom'; query_language_version: number;
        spec: ColumnType<import("@cabildo-abierto/api").VisualizationSpecV1, string, string>;
    };
    visualization_dataset: {visualization_id: string; dataset_topic_id: string; dataset_block_number: string};
    document: {
        id: string; file_id: string; source_url: Generated<string | null>; title: string; description: string;
    };
    document_block: {
        id: string; file_id: string; position: number; type_id: string; content: string;
    };
    reaction: {
        id: string;
        type: string;
        subject_id: string;
        reason_id: string | null;
    };
};
