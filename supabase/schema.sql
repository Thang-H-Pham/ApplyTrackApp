CREATE TYPE application_status as ENUM('saved', 'applied', 'oa', 'interview', 'offer', 'rejected');

CREATE TABLE applications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), 
    user_id uuid NOT NULL, 
    company text NOT NULL,
    role text NOT NULL, 
    url text,
    location text,
    pay text, 
    deadline date,
    skills text[] DEFAULT '{}' NOT NULL,
    status application_status NOT NULL DEFAULT 'saved',
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE status_history(
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), 
    application_id uuid NOT NULL, 
    from_status application_status, 
    to_status application_status NOT NULL, 
    changed_at timestamptz NOT NULL DEFAULT now(), 
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

CREATE TABLE notes(
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), 
    application_id uuid NOT NULL, 
    body text NOT NULL, 
    created_at timestamptz NOT NULL DEFAULT now(),
     FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;