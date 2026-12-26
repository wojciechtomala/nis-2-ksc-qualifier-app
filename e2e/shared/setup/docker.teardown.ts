import { execSync } from 'node:child_process';
import { DOCKER } from '@shared/constants/docker.constants';

export default function removeContainers(): void {
  execSync(`${DOCKER.compose} down --rmi local`, { cwd: '..', stdio: 'inherit' });
}
