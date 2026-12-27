-- Enum: the 6 allowed statuses, one per Kanban column
CREATE TYPE application_status as ENUM('saved', 'applied', 'oa', 'interview', 'offer', 'rejected');

-- Tables: applications (job applications), status_history (status changes), notes (notes on an application)
CREATE TABLE applications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), 
    user_id uuid NOT NULL, -- the logged-in user who owns this row 
    company text NOT NULL,
    role text NOT NULL, 
    url text,
    location text,
    pay text, 
    deadline date,
    skills text[] DEFAULT '{}' NOT NULL, -- empty list by default, never NULL
    status application_status NOT NULL DEFAULT 'saved',
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE status_history(
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), 
    application_id uuid NOT NULL, 
    from_status application_status, -- NULL for the first entry, when the application is created 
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

-- Row Level Security: lock all three tables. No policy = no access; the policies below open them up.
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Table grants: let logged-in users reach the tables at all. RLS policies then decide which rows.
-- (anon gets no grants, so logged-out users are blocked.)
GRANT SELECT, INSERT, UPDATE, DELETE ON applications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON status_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON notes TO authenticated;

    -- Policies: Applications. Each user can see and change only their own rows.
    CREATE POLICY "Users can view their own applications" 
        on applications 
        FOR SELECT 
        TO authenticated 
        USING (user_id = auth.uid());

    CREATE POLICY "Users can add their own applications" 
        on applications 
        FOR INSERT 
        TO authenticated 
        WITH CHECK (user_id = auth.uid());

    CREATE POLICY "Users can update their own applications" 
        on applications 
        FOR UPDATE 
        TO authenticated 
        USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

    CREATE POLICY "Users can delete their own applications" 
        on applications 
        FOR DELETE 
        TO authenticated 
        USING (user_id = auth.uid());

    -- Policies: Status History. Each user can see and change only their own rows.
    CREATE POLICY "Users can view their own applications" 
        on status_history 
        FOR SELECT 
        TO authenticated 
        USING (EXISTS (SELECT * FROM applications WHERE applications.id = status_history.application_id AND applications.user_id = auth.uid()));

    CREATE POLICY "Users can add their own applications" 
        on status_history 
        FOR INSERT 
        TO authenticated 
        WITH CHECK (EXISTS (SELECT * FROM applications WHERE applications.id = status_history.application_id AND applications.user_id = auth.uid()));

    CREATE POLICY "Users can update their own applications" 
        on status_history 
        FOR UPDATE 
        TO authenticated 
        USING (EXISTS (SELECT * FROM applications WHERE applications.id = status_history.application_id AND applications.user_id = auth.uid())) 
        WITH CHECK (EXISTS (SELECT * FROM applications WHERE applications.id = status_history.application_id AND applications.user_id = auth.uid()));

    CREATE POLICY "Users can delete their own applications" 
        on status_history 
        FOR DELETE 
        TO authenticated 
        USING (EXISTS (SELECT * FROM applications WHERE applications.id = status_history.application_id AND applications.user_id = auth.uid()));

    -- Policies: Notes. Each user can see and change only their own rows.
    CREATE POLICY "Users can view their own applications" 
        on notes 
        FOR SELECT 
        TO authenticated 
        USING (EXISTS (SELECT * FROM applications WHERE applications.id = notes.application_id AND applications.user_id = auth.uid()));

    CREATE POLICY "Users can add their own applications" 
        on notes 
        FOR INSERT 
        TO authenticated 
        WITH CHECK (EXISTS (SELECT * FROM applications WHERE applications.id = notes.application_id AND applications.user_id = auth.uid()));

    CREATE POLICY "Users can update their own applications" 
        on notes 
        FOR UPDATE 
        TO authenticated 
        USING (EXISTS (SELECT * FROM applications WHERE applications.id = notes.application_id AND applications.user_id = auth.uid())) 
        WITH CHECK (EXISTS (SELECT * FROM applications WHERE applications.id = notes.application_id AND applications.user_id = auth.uid()));

    CREATE POLICY "Users can delete their own applications" 
        on notes 
        FOR DELETE 
        TO authenticated 
        USING (EXISTS (SELECT * FROM applications WHERE applications.id = notes.application_id AND applications.user_id = auth.uid()));