"use client"

import { useState } from "react"

interface AvatarProps {
    src?: string;
    name: string,
    size?: number;
}

export default function Avatar({ src, name, size = 32 }: AvatarProps) {

    const [failed, setFailed] = useState(false);

    if (src && !failed) {
        return (

            <img src={src}
                alt={name}
                width={size}
                height={size}
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className="shrink-0 rounded-full object-cover"
                style={{ width: size, height: size }}
            />
        )
    }

    return (
        <div className="flex shrink-0 items-center justify-center rounded-full bg-zinc-700 text-sm font-medium text-zinc-100"
            style={{ width: size, height: size }}
        >
            {name.charAt(0).toUpperCase()}
        </div>
    )
}