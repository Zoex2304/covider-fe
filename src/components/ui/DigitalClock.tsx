import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

export function DigitalClock() {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Timezones
    const tzJakarta = 'Asia/Jakarta';
    const tzNY = 'America/New_York';

    const timeJakarta = toZonedTime(time, tzJakarta);
    const timeNY = toZonedTime(time, tzNY);

    // Format: HH:mm:ss
    const formatStr = 'HH:mm';

    return (
        <div className="flex items-center gap-6 px-4 py-2 bg-background/40 backdrop-blur-md rounded-full border border-border/30">
            <div className="flex items-center gap-3">
                <img
                    src="https://flagcdn.com/w40/id.png"
                    alt="Indonesia Flag"
                    className="w-6 h-4 object-cover rounded-[2px]"
                />
                <div className="flex flex-col items-start -space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Jakarta</span>
                    <span className="text-sm font-mono font-semibold text-foreground tracking-wide">
                        {format(timeJakarta, formatStr)} <span className="text-[10px] text-muted-foreground">WIB</span>
                    </span>
                </div>
            </div>

            <div className="h-6 w-[1px] bg-border/50"></div>

            <div className="flex items-center gap-3">
                <img
                    src="https://flagcdn.com/w40/us.png"
                    alt="USA Flag"
                    className="w-6 h-4 object-cover rounded-[2px]"
                />
                <div className="flex flex-col items-start -space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">New York</span>
                    <span className="text-sm font-mono font-semibold text-foreground tracking-wide">
                        {format(timeNY, formatStr)} <span className="text-[10px] text-muted-foreground">EST</span>
                    </span>
                </div>
            </div>
        </div>
    );
}
