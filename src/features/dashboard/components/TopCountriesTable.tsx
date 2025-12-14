import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/utils/formatters";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import type { GeographicalCountry } from "@/features/countries/types/geographical";
import CountryDetailModal from "@/features/countries/components/CountryDetailModal";

interface TopCountriesTableProps {
  countries: GeographicalCountry[];
}

export default function TopCountriesTable({
  countries,
}: TopCountriesTableProps) {
  const [selectedDetailCountry, setSelectedDetailCountry] = useState<string | null>(null);
  const topCountries = countries.slice(0, 10);

  // We need to support both possible structures during migration if necessary,
  // but assuming API output is fixed:


  return (
    <>
      <Card className="bg-card/30 backdrop-blur-md border-border/40">
        <CardHeader>
          <CardTitle>Top 10 Affected Countries</CardTitle>
          <CardDescription>
            Countries with highest confirmed cases
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">#</TableHead>
                <TableHead>Country</TableHead>
                <TableHead className="text-right">Confirmed</TableHead>
                <TableHead className="text-right">Deaths</TableHead>
                <TableHead className="text-right">Active</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topCountries.map((country, index) => (
                <TableRow
                  key={country.country}
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setSelectedDetailCountry(country.country)}
                >
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      {country.image_url ? (
                        <img
                          src={country.image_url}
                          alt={country.country}
                          className="w-6 h-4 object-cover rounded-[1px] shadow-sm"
                        />
                      ) : (
                        <div className="w-6 h-4 bg-muted rounded-[1px]" />
                      )}
                      {country.country}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="secondary">
                      {formatNumber(country.confirmed)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-red-500">
                    {formatNumber(country.deaths)}
                  </TableCell>
                  <TableCell className="text-right text-orange-500">
                    {formatNumber(country.active)}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedDetailCountry && (
        <CountryDetailModal
          open={!!selectedDetailCountry}
          onOpenChange={(isOpen) => !isOpen && setSelectedDetailCountry(null)}
          country={selectedDetailCountry}
        />
      )}
    </>
  );
}
