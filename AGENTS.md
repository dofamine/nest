# Project coding style

- Give each method one responsibility. Extract a step into a named method when it serves a distinct purpose.
- Aim for at most 35 lines per method and cap methods at 40 lines.
- Keep control-flow nesting to at most two levels. Use blank lines to separate logical steps.
- Name methods with an action followed by the resource they act on. Use `get` to retrieve a value, `set` to assign a value, `connect` to establish a connection, `create` to create a resource, and `update` to change an existing resource. Examples include `getPatientFile`, `setFileStatus`, `connectToDatabase`, `createPatientFile`, and `updatePatientFileMetadata`.
- Preserve method names required by frameworks and interfaces. Name variables and configuration after what they represent, such as `documentRows` and `documentActionIcons`.
- Declare each method's return type explicitly. Use `Promise<T>` for asynchronous results and `void` or `Promise<void>` when there is no value to return.
- Name constructor-injected dependencies after the entity and its role. Examples include `userService`, `profileService`, and `profileController`.
- Give each NestJS component its own file. Keep controllers, services, filters, interceptors, guards, decorators, and similar components in separate files according to their responsibilities.

See [frontend/skills.md](frontend/skills.md) for Angular conventions.
