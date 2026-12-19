import { useState } from 'react';
import { CheckField, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

export default function SystemdTimerGenerator() {
  const [name, setName] = useState('backup');
  const [description, setDescription] = useState('Nightly backup');
  const [command, setCommand] = useState('/usr/local/bin/backup.sh');
  const [schedule, setSchedule] = useState('daily');
  const [time, setTime] = useState('02:30');
  const [weekday, setWeekday] = useState('Mon');
  const [persistent, setPersistent] = useState(true);
  const [delay, setDelay] = useState('0');

  const onCalendar =
    schedule === 'hourly' ? 'hourly'
    : schedule === 'daily' ? `*-*-* ${time}:00`
    : schedule === 'weekly' ? `${weekday} *-*-* ${time}:00`
    : schedule === 'monthly' ? `*-*-01 ${time}:00`
    : time; // custom: the time field holds the full OnCalendar value

  const service = `[Unit]
Description=${description}

[Service]
Type=oneshot
ExecStart=${command}
`;
  const timer = `[Unit]
Description=${description} (timer)

[Timer]
OnCalendar=${onCalendar}
${persistent ? 'Persistent=true\n' : ''}${Number(delay) > 0 ? `RandomizedDelaySec=${delay}\n` : ''}Unit=${name}.service

[Install]
WantedBy=timers.target
`;
  const install = `# Save the two units above as /etc/systemd/system/${name}.service
# and /etc/systemd/system/${name}.timer, then:
sudo systemctl daemon-reload
sudo systemctl enable --now ${name}.timer
systemctl list-timers ${name}.timer   # verify next run
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <TextField label="Unit name" value={name} onChange={setName} hint="Letters, digits, dashes" />
          <TextField label="Description" value={description} onChange={setDescription} />
          <TextField label="Command to run" value={command} onChange={setCommand} />
        </div>
        <div className={grid3}>
          <SelectField label="Schedule" value={schedule} onChange={setSchedule} options={[
            { value: 'hourly', label: 'Hourly' }, { value: 'daily', label: 'Daily' },
            { value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly (1st)' },
            { value: 'custom', label: 'Custom OnCalendar' },
          ]} />
          {schedule === 'weekly' && (
            <SelectField label="Weekday" value={weekday} onChange={setWeekday}
              options={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => ({ value: d, label: d }))} />
          )}
          {schedule !== 'hourly' && (
            <TextField label={schedule === 'custom' ? 'OnCalendar value' : 'Time (HH:MM)'} value={time} onChange={setTime} />
          )}
          <TextField label="Random delay (seconds)" value={delay} onChange={setDelay} hint="0 = run exactly on time" />
        </div>
        <CheckField label="Persistent — run missed jobs after downtime" checked={persistent} onChange={setPersistent} />
      </div>
      <OutputPanel label={`${name}.service`} value={service} downloadName={`${name}.service`} />
      <OutputPanel label={`${name}.timer`} value={timer} downloadName={`${name}.timer`} />
      <OutputPanel label="Install commands" value={install} downloadName="install.txt" />
      <Note>Times use the server's local timezone unless you append a zone, e.g. OnCalendar=*-*-* 02:30:00 Asia/Dhaka (systemd 239+).</Note>
    </div>
  );
}
