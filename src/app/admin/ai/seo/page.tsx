'use client';

import { useState, useTransition } from 'react';
import AdminLayout from '@/components/admin/admin-layout';
import AiSeoTab from '@/components/admin/ai-seo-tab';

export default function AiSeoPage() {
    const [isPending, startTransition] = useTransition();

    return (
        <AdminLayout>
            <AiSeoTab 
                isPending={isPending}
                startTransition={startTransition}
            />
        </AdminLayout>
    );
}
