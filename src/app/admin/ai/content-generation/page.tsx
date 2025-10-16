'use client';

import { useState, useTransition } from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import ContentGenerationTab from '@/components/admin/content-generation-tab';

export default function ContentGenerationPage() {
    const [isPending, startTransition] = useTransition();

    return (
        <AdminLayout>
            <ContentGenerationTab 
                isPending={isPending}
                startTransition={startTransition}
            />
        </AdminLayout>
    );
}
