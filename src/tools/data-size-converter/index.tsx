import { UnitConverter, linear } from '../../components/converter';

export default function DataSizeConverter() {
  return (
    <UnitConverter
  units={[
    linear('bit', 'Bits (bit)', 'bit', 0.125),
    linear('byte', 'Bytes (B)', 'B', 1),
    linear('kb', 'Kilobytes (KB, decimal)', 'KB', 1000),
    linear('mb', 'Megabytes (MB, decimal)', 'MB', 1000 ** 2),
    linear('gb', 'Gigabytes (GB, decimal)', 'GB', 1000 ** 3),
    linear('tb', 'Terabytes (TB, decimal)', 'TB', 1000 ** 4),
    linear('kib', 'Kibibytes (KiB, binary)', 'KiB', 1024),
    linear('mib', 'Mebibytes (MiB, binary)', 'MiB', 1024 ** 2),
    linear('gib', 'Gibibytes (GiB, binary)', 'GiB', 1024 ** 3),
    linear('tib', 'Tebibytes (TiB, binary)', 'TiB', 1024 ** 4),
  ]} defaultValue="1" defaultFrom="gb" defaultTo="gib"
  negativeError="Data size cannot be negative."
  note="Decimal (SI): 1 KB = 1,000 B. Binary (IEC): 1 KiB = 1,024 B — this is why a '500 GB' drive shows about 465 GiB."
    />
  );
}
